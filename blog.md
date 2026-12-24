---
layout: page
title: Blog
permalink: /blog/
---

Notes on simulation, numerical methods and machine learning.

{%- for post in site.posts %}
## [{{ post.title }}]({{ post.url | relative_url }})
*{{ post.date | date: "%B %-d, %Y" }}*

{{ post.description }}

{% endfor %}
