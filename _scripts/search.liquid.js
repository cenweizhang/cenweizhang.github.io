---
permalink: /assets/js/search-data.js
---
const ninja = document.querySelector('ninja-keys');
ninja.data = [
  {
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = {{ '/' | relative_url | jsonify }};
    },
  },
  {% assign sorted_pages = site.pages | sort: 'nav_order' %}
  {% for p in sorted_pages %}
    {% if p.nav and p.autogen == null %}
      {
        id: {{ p.url | prepend: 'nav-' | jsonify }},
        title: {{ p.title | strip | truncatewords: 13 | jsonify }},
        description: {{ p.description | strip_html | strip_newlines | strip | jsonify }},
        section: "Navigation",
        handler: () => {
          window.location.href = {{ p.url | relative_url | jsonify }};
        },
      },
    {% endif %}
  {% endfor %}
  {% if site.posts_in_search %}
    {% for post in site.posts %}
      {
        id: {{ post.url | prepend: 'post-' | jsonify }},
        title: {{ post.title | strip | truncatewords: 13 | jsonify }},
        description: {{ post.description | strip_html | strip_newlines | strip | jsonify }},
        section: "Posts",
        handler: () => {
          {% if post.redirect contains '://' %}
            window.open({{ post.redirect | jsonify }}, "_blank", "noopener");
          {% else %}
            window.location.href = {{ post.redirect | default: post.url | relative_url | jsonify }};
          {% endif %}
        },
      },
    {% endfor %}
  {% endif %}
  {% for collection in site.collections %}
    {% if collection.label == 'news' or collection.label == 'projects' %}
      {% for item in collection.docs %}
        {% if item.inline %}
          {% assign title = item.content | strip_html | normalize_whitespace | strip %}
        {% else %}
          {% assign title = item.title %}
        {% endif %}
        {
          id: {{ item.url | prepend: collection.label | jsonify }},
          title: {{ title | truncatewords: 13 | jsonify }},
          description: {{ item.description | strip_html | strip_newlines | strip | jsonify }},
          section: {{ collection.label | capitalize | jsonify }},
          handler: () => {
            {% if item.inline %}
              window.location.href = {{ '/news/' | relative_url | jsonify }};
            {% elsif item.redirect contains '://' %}
              window.open({{ item.redirect | jsonify }}, "_blank", "noopener");
            {% else %}
              window.location.href = {{ item.redirect | default: item.url | relative_url | jsonify }};
            {% endif %}
          },
        },
      {% endfor %}
    {% endif %}
  {% endfor %}
  {% if site.enable_darkmode %}
    {
      id: "light-theme",
      title: "Change theme to light",
      section: "Theme",
      handler: () => setThemeSetting("light"),
    },
    {
      id: "dark-theme",
      title: "Change theme to dark",
      section: "Theme",
      handler: () => setThemeSetting("dark"),
    },
    {
      id: "system-theme",
      title: "Use system default theme",
      section: "Theme",
      handler: () => setThemeSetting("system"),
    },
  {% endif %}
];
