---
layout: page
permalink: /publications/
title: Publications
description:
nav: true
nav_order: 2
show_citations: true # counts in _data/citations.yml, refreshed by bin/update_citations.py
---
<!-- _pages/publications.md -->

<div>For full publication list with citations visit my <a href="https://scholar.google.com/citations?user=fM3bx6AAAAAJ">Google Scholar</a> profile. Select a figure to enlarge it.</div>


{% include citation_summary.html %}

{% include publication_filter.html %}

<ul class="pub-legend">
  <li style="--venue: #1f4fb8">Conference</li>
  <li style="--venue: #0b6b3a">Journal</li>
  <li style="--venue: #a85508">Workshop</li>
  <li style="--venue: #b3261e">Thesis</li>
  <li style="--venue: #83249b">Preprint</li>
  <li style="--venue: #0b7288">Book</li>
</ul>

<div class="publications">

{% bibliography -f {{ site.scholar.bibliography }} %}

</div>
