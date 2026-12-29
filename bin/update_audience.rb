# frozen_string_literal: true

require "json"
require "net/http"
require "tempfile"
require "time"
require "yaml"

# Only aggregate counters belong in the public file. Never serialize the API
# response, request headers, path data, or any visitor-level information.
class Audience
  RETRY_DELAYS = [5, 20, 60].freeze

  def initialize(code, token)
    raise "Invalid GoatCounter site code" unless /\A[a-z0-9-]+\z/.match?(code)
    raise "Missing GOATCOUNTER_TOKEN" if token.to_s.strip.empty?

    @base = "https://#{code}.goatcounter.com/api/v0/stats/"
    @token = token.strip
  end

  def snapshot(now = Time.now.utc)
    today = now.to_date
    # The site was registered in December 2026. Never let the API's implicit
    # one-week default cap the all-time range.
    starts = { "all" => Date.new(2026, 1, 1), "30" => today - 29, "7" => today - 6 }
    ranges = starts.transform_values do |start|
      countries = locations(start, today)
      result = get("total", start: "#{start}T00:00:00Z", end: "#{today}T23:59:59Z")
      total = count(result.fetch("total")) - count(result.fetch("total_events", 0))
      { total: count(total), countries: countries }
    end
    { updated: now.iso8601, ranges: ranges }
  end

  def write_snapshot(path)
    # Publish all three time ranges together, or leave the previous file intact.
    json = JSON.generate(snapshot) + "\n"
    Tempfile.create("visits", File.dirname(path)) do |file|
      file.write(json)
      file.close
      File.rename(file.path, path)
    end
  end

  private

  def count(value)
    raise "Invalid GoatCounter count" unless value.is_a?(Integer) && value >= 0

    value
  end

  def locations(start, finish)
    countries = Hash.new(0)
    offset = 0
    loop do
      # GoatCounter groups locations by whole UTC days. Midday avoids shifting
      # the day when the account timezone is set to Hong Kong.
      page = get("locations", start: "#{start}T12:00:00Z", end: "#{finish}T12:00:00Z", limit: 100, offset: offset)
      rows = page.fetch("stats") || []
      rows.each do |row|
        code = row.fetch("id", "").to_s.upcase
        next unless /\A[A-Z]{2}\z/.match?(code)

        views = count(row.fetch("count"))
        countries[code] += views if views.positive?
      end
      break unless page["more"]
      raise "Invalid GoatCounter pagination" if rows.empty? || offset >= 300

      offset += rows.length
    end
    countries.sort.to_h
  end

  def get(resource, **query)
    uri = URI(@base + resource)
    uri.query = URI.encode_www_form(query)
    sleep(0.32) # Stay below the hosted API's four requests per second.
    attempt = 0
    loop do
      begin
        response = request(uri)
        return JSON.parse(response.body) if response.is_a?(Net::HTTPSuccess)

        # The hosted stats endpoint can briefly return 404. Never follow
        # redirects with the token or retry authentication failures.
        status = response.code.to_i
        reason = "HTTP #{status}"
        retryable = [404, 408, 429].include?(status) || status >= 500
      rescue Timeout::Error, SocketError, EOFError, Errno::ECONNRESET, Errno::ECONNREFUSED, Errno::ETIMEDOUT, Errno::EPIPE => e
        reason = e.class.name
        retryable = true
      end

      delay = RETRY_DELAYS[attempt]
      raise "GoatCounter #{resource} failed (#{reason})" unless retryable && delay

      attempt += 1
      warn "GoatCounter #{resource} failed (#{reason}). Retry #{attempt}/#{RETRY_DELAYS.size} in #{delay}s."
      sleep(delay)
    end
  rescue JSON::ParserError
    raise "Invalid GoatCounter response", cause: nil
  end

  def request(uri)
    headers = { "Authorization" => "Bearer #{@token}", "Content-Type" => "application/json" }
    Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 8, read_timeout: 20) do |http|
      http.max_retries = 0 # Keep all retries within the budget above.
      http.get(uri.request_uri, headers)
    end
  end
end

if __FILE__ == $PROGRAM_NAME
  code = YAML.safe_load_file("_config.yml").fetch("goatcounter_code")
  Audience.new(code, ENV["GOATCOUNTER_TOKEN"]).write_snapshot(ARGV.fetch(0))
end
