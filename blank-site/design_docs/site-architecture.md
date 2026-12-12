# Site Architecture

## Core Philosophy

The website is organised around customer search intent.

Primary Content

- Solutions
- Projects
- Knowledge

Supporting Content

- Industries
- Equipment Types

---

# Navigation

Primary Navigation

- Published parent solutions, each as a direct link (child solutions are linked from their parent page)
- Projects
- Articles
- Why Steelform
- Contact Us

Primary CTA

- Request Quote

Secondary CTA

- Speak to Kevin

---

# URL Structure

/

Home Page

---

- `/[parentSlug]`
- `/[parentSlug]/[childSlug]`

Note:
Route parameters are derived from Solution slug fields.

Parent Solution:
slug.current

Child Solution:
parent.slug.current + slug.current

Examples:
- Parent: `/excavator-buckets`, `/excavator-attachments`
- Child: `/excavator-buckets/rock-bucket`

Parent slugs share the site root with static routes, so those route names are reserved.

Template:

Content Page

---

/projects/[slug]

Examples:

- /projects/cat-336-rock-bucket
- /projects/komatsu-bucket-rebuild

Template:

Project Page

---

/knowledge/[slug]

Examples:

- /knowledge/bucket-rebuild-vs-replacement
- /knowledge/hardox-vs-bisalloy

Template:

Article Page

---

/industries/[slug]

Examples:

- /industries/mining
- /industries/quarrying
- /industries/construction

Template:

Content Page

---

/equipment/[slug]

Examples:

- /equipment/cat-336
- /equipment/komatsu-pc450

Template:

Content Page

---

/why-steelform

Template:

Content Page

---

/contact

Template:

Content Page

---

# Page Templates

## Home Page

Purpose

Introduce capability and route users to content.

Sections

1. Hero
2. Trust Bar
3. Featured Solutions
4. Featured Projects
5. Featured Articles
6. CTA

---

## Content Page

Used By

- Solution parent
- Solution child
- Industry
- Equipment Type
- Why Steelform
- Contact

Sections

1. Hero
2. Main Content
3. Related Projects
4. Related Articles
5. CTA

---

## Project Page

Used By

- Project

Sections

1. Hero
2. Project Overview
3. Gallery
4. CTA

---

## Article Page

Used By

- Article

Sections

1. Hero
2. Main Content
3. Related Articles
4. CTA

---

# Reusable Components

## Hero

Fields

- Title
- Summary
- Image
- Primary CTA

---

## Trust Bar

Fields

- Label
- Icon

Examples

- Australian Made
- Mining Experience
- Engineering Expertise
- Custom Manufacturing

---

## Card Grid

Used For

- Solutions
- Projects
- Articles
- Industries
- Equipment Types

Card Fields

- Image
- Title
- Summary
- Link

---

## Gallery

Fields

- Images[]
- Videos[]

---

## CTA

Fields

- Heading
- Summary
- Button

---

# Development Principles

1. Content and Mobile first.
2. Relationships over page hierarchy.
3. Reusable components.
4. Minimal templates.
5. Search intent driven.
6. Every page should support a quote request.

---

## Data Requirements

### Solution Page

Requires:
- Solution
- Child Solutions
- Related Projects
- Related Articles

### Industries Page

Requires:
- Industry
- Related Projects
- Related Articles

### Equipment Page

Requires:
- Equipment Type
- Related Projects
- Related Articles