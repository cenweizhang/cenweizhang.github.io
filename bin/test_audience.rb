# frozen_string_literal: true

require "minitest/autorun"
require "tmpdir"
require_relative "update_audience"

class AudienceTest < Minitest::Test
  def snapshot(&request)
    client = Audience.new("example", "unused")
    client.define_singleton_method(:get, &request)
    client.snapshot(Time.utc(2027, 1, 3, 9))
  end

  def test_pagination_dates_and_public_fields
    starts = []
    data = snapshot do |resource, **query|
      if resource == "total"
        starts << query[:start]
        { "total" => 15, "total_events" => 2, "stats" => [{ "hourly" => [1, 2] }] }
      elsif query[:offset].zero?
        { "stats" => [{ "id" => "us", "name" => "not published", "count" => 8 }], "more" => true }
      else
        { "stats" => [{ "id" => "HK", "count" => 4 }, { "id" => "unknown", "count" => 1 }] }
      end
    end
    assert_equal %w[2026-01-01T00:00:00Z 2026-12-05T00:00:00Z 2026-12-28T00:00:00Z], starts
    assert_equal %w[all 30 7], data[:ranges].keys
    data[:ranges].each_value do |range|
      assert_equal({ total: 13, countries: { "US" => 8, "HK" => 4 } }, range)
    end
  end

  def test_empty_site
    data = snapshot { |resource, **| resource == "total" ? { "total" => 0 } : { "stats" => nil } }
    assert_equal({ total: 0, countries: {} }, data[:ranges]["all"])
  end

  def test_invalid_responses_stop_the_update
    assert_raises(KeyError) { snapshot { |*, **| {} } }
    assert_raises(RuntimeError) { snapshot { |*, **| { "stats" => [], "more" => true } } }
    assert_raises(RuntimeError) { snapshot { |*, **| { "stats" => [{ "id" => "GB", "count" => -1 }] } } }
    assert_raises(RuntimeError) { Audience.new("example", "") }
  end

  def test_retries_only_the_failed_request
    client = offline_client(200, 404, 200, 200, 200, 200, 200)
    capture_io do
      data = client.snapshot
      assert_equal 10, data[:ranges]["all"][:total]
    end
    assert_equal [5], @delays
    assert_equal 7, @requests.size
    assert_equal @requests[1], @requests[2]
    assert_equal "/api/v0/stats/total", @requests[2].path
  end

  def test_exhausted_retries_preserve_the_previous_snapshot
    Dir.mktmpdir do |dir|
      path = File.join(dir, "visits.json")
      offline_client(*([200] * 6)).write_snapshot(path)
      original = File.read(path)
      assert_equal 10, JSON.parse(original)["ranges"]["all"]["total"]

      # Fail in the last range after the earlier requests returned new data.
      client = offline_client(200, 200, 200, 200, 404, 404, 404, 404, views: 15)
      _, log = capture_io do
        error = assert_raises(RuntimeError) { client.write_snapshot(path) }
        assert_includes error.message, "locations failed (HTTP 404)"
      end
      assert_equal [5, 20, 60], @delays
      assert_equal 8, @requests.size
      refute_includes log, "unused"
      assert_equal original, File.read(path)
      assert_equal ["visits.json"], Dir.children(dir)

      offline_client(*([200] * 6), views: 16).write_snapshot(path)
      assert_equal 16, JSON.parse(File.read(path))["ranges"]["all"]["total"]
    end
  end

  def test_transient_network_and_service_failures
    client = offline_client(Net::ReadTimeout.new, 429, 503, 200, 200, 200, 200, 200, 200)
    capture_io { assert_equal 10, client.snapshot[:ranges]["7"][:total] }
    assert_equal [5, 20, 60], @delays
  end

  def test_no_retries_for_redirects_or_credential_errors
    [302, 401, 403].each do |status|
      client = offline_client(status)
      assert_raises(RuntimeError) { client.snapshot }
      assert_equal 1, @requests.size
      assert_empty @delays
    end
  end

  def test_map_indexes
    geo = JSON.parse(File.read("assets/json/audience-map.json"))
    places = geo.fetch("places")
    codes = places.map { |p| p.fetch("code") }
    assert_equal codes.uniq, codes
    assert_operator codes.size, :>=, 249
    assert places.all? { |p| p["x"].between?(0, 1000) && p["y"].between?(0, 420) }
    %w[large small].each do |key|
      assert geo.fetch(key).fetch("dots").all? { |_, _, id| id.between?(0, places.size) }
    end
  end

  private

  def offline_client(*responses, views: 10)
    client = Audience.new("example", "unused")
    delays = @delays = []
    requests = @requests = []
    client.define_singleton_method(:sleep) { |seconds| delays << seconds if seconds >= 1 }
    client.define_singleton_method(:request) do |uri|
      requests << uri
      result = responses.shift
      raise result if result.is_a?(Exception)

      code = result.to_s
      response = Net::HTTPResponse::CODE_TO_OBJ.fetch(code).new("1.1", code, "")
      data = uri.path.end_with?("/total") ? { total: views } : { stats: [{ id: "JP", count: views }] }
      response.define_singleton_method(:body) { JSON.generate(data) }
      response
    end
    client
  end
end
