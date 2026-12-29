# frozen_string_literal: true

require "minitest/autorun"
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
end
