# frozen_string_literal: true

require "json"
require "net/http"
require "time"
require "yaml"

# Only aggregate counters belong in the public file. Never serialize the API
# response, request headers, path data, or any visitor-level information.
class Audience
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
    headers = { "Authorization" => "Bearer #{@token}", "Content-Type" => "application/json" }
    3.times do |attempt|
      sleep(0.32) # Stay below the hosted API's four requests per second.
      response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 8, read_timeout: 20) do |http|
        http.get(uri.request_uri, headers)
      end
      return JSON.parse(response.body) if response.is_a?(Net::HTTPSuccess)

      # Do not follow redirects with the authorization header.
      status = response.code.to_i
      raise "GoatCounter #{resource} returned HTTP #{status}" if attempt == 2 || (status != 429 && status < 500)

      sleep(2**attempt)
    end
  rescue JSON::ParserError
    raise "Invalid GoatCounter response", cause: nil
  end
end

if __FILE__ == $PROGRAM_NAME
  code = YAML.safe_load_file("_config.yml").fetch("goatcounter_code")
  snapshot = Audience.new(code, ENV["GOATCOUNTER_TOKEN"]).snapshot
  File.write(ARGV.fetch(0), JSON.generate(snapshot) + "\n")
end
