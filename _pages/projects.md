---
layout: page
permalink: /projects/
title: projects
nav: false
nav_order: 3
sitemap: false
---

{% if site.projects.size > 0 %}

<div class="projects">
  <div class="row row-cols-1 row-cols-md-2">
    {% assign sorted_projects = site.projects | sort: 'importance' %}
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
</div>
{% else %}
<p>Projects will be added here.</p>
{% endif %}
