import { defineQuery } from 'next-sanity';

// Every list query names the fields its components read, instead of `...`:
// the results are serialized into each page's HTML and again into the React
// payload, so Sanity's system fields and unused text cost twice. Localized
// fields keep only the visitor's language (`$lang`: "en" or "pt"), or the
// first one filled in when that one is empty, so the components' helpers read
// them unchanged.

// Projects
export const listProjectsQuery = defineQuery(`
  *[_type == "project"] {
    _id,
    "name": select(count(name[_key == $lang && value != ""]) > 0 => name[_key == $lang], name[value != ""][0..0]),
    "description": select(count(description[_key == $lang && value != ""]) > 0 => description[_key == $lang], description[value != ""][0..0]),
    images,
    url,
    repo,
    classified,
    dossierFile,
    date,
    skills[]->{ _id, name, svgCode }
  } | order(date desc)
`);

// The home preview leaves classified projects out: they're an easter egg for
// whoever goes looking on the projects page.
export const previewProjectsQuery = defineQuery(`
  *[_type == "project" && classified != true] {
    _id,
    "name": select(count(name[_key == $lang && value != ""]) > 0 => name[_key == $lang], name[value != ""][0..0]),
    "description": select(count(description[_key == $lang && value != ""]) > 0 => description[_key == $lang], description[value != ""][0..0]),
    images,
    url,
    repo,
    classified,
    dossierFile,
    date,
    skills[]->{ _id, name, svgCode }
  } | order(date desc)[0..2]
`);

// Experiences
export const listExperiencesQuery = defineQuery(`
  *[_type == "experience"] {
    ...,
    skills[]->{ _id, name }
  } | order(endDate desc)
`);

export const previewExperiencesQuery = defineQuery(`
  *[_type == "experience"] {
    ...,
    skills[]->{ _id, name }
  } | order(endDate desc)[0..2]
`);

// Home hero: the current roles (newest first) and a few headline numbers.
export const heroQuery = defineQuery(`
  {
    "current": *[_type == "experience" && !defined(endDate)] | order(startDate desc) {
      _id,
      title,
      company,
      startDate
    },
    "careerStart": *[_type == "experience"] | order(startDate asc)[0].startDate,
    "projectCount": count(*[_type == "project"]),
    "skillCount": count(*[_type == "skill"]),
    "companyCount": count(array::unique(*[_type == "experience"].company))
  }
`);

// Skills. A skill without its own logo borrows its category's, resolved here
// so the category's SVG isn't repeated on every one of its cards.
export const listSkillsQuery = defineQuery(`
  *[_type == "skill"] {
    _id,
    name,
    accentColor,
    tags,
    proficiency,
    yearsOfExperience,
    "description": select(count(description[_key == $lang && value != ""]) > 0 => description[_key == $lang], description[value != ""][0..0]),
    "flavorText": select(count(flavorText[_key == $lang && value != ""]) > 0 => flavorText[_key == $lang], flavorText[value != ""][0..0]),
    "svgCode": coalesce(svgCode, category->fallbackSvgCode),
    category->{
      _id,
      accentColor,
      "name": select(count(name[_key == $lang && value != ""]) > 0 => name[_key == $lang], name[value != ""][0..0])
    }
  } | order(category->order asc, name asc)
`);

// Just the logos, for the home: its skills section loads them after the page.
export const skillLogosQuery = defineQuery(`
  *[_type == "skill"] { _id, "svgCode": coalesce(svgCode, category->fallbackSvgCode) }
`);

export const listSkillCategoriesQuery = defineQuery(`
  *[ _type == "skillCategory"] | order(order asc)
`);

// Profile: the single document of everything the site says about Anderson
// that isn't an experience, project or skill. `knowsAbout` (structured data)
// is derived from the deck rather than kept as a second list.
export const profileQuery = defineQuery(`
  *[_type == "profile" && _id == "profile"][0] {
    fullName,
    shortName,
    nickname,
    jobTitle,
    headline,
    location,
    terminal,
    photo {
      alt,
      crop,
      hotspot,
      asset->{ _id, metadata { lqip, dimensions { width, height } } }
    },
    nameVariants,
    tagline,
    lead,
    aboutTitle,
    roles,
    bio,
    cardFlavor,
    tatakae {
      title,
      lede,
      facts,
      files[] {
        _key,
        codename,
        name,
        status,
        since,
        accessKey,
        summary,
        "skills": skills[]->{ _id, name }
      }
    },
    contactTitle,
    contactInvite,
    email,
    "resume": { "en": resume.en.asset->url, "pt": resume.pt.asset->url },
    socials[] { _key, platform, url, handle, blurb, inContact, inHero },
    projectsIntro,
    experiencesIntro,
    skillsIntro,
    seoDescription,
    shareTagline,
    pageDescriptions,
    quote,
    quoteCredit,
    footerTagline,
    "knowsAbout": *[_type == "skill" && proficiency in ["advanced", "expert"]] | order(name asc).name
  }
`);
