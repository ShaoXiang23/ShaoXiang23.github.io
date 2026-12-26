# Shaoxiang Guo · 郭少翔

[Academic homepage](https://shaoxiang23.github.io/) · [Publications](https://shaoxiang23.github.io/publications/) · [CV](https://shaoxiang23.github.io/cv/) · [ORCID](https://orcid.org/0000-0001-6836-284X)

I am a postdoctoral researcher at Zhejiang University. My work spans audio-visual speaker diarization, 3D hand reconstruction and optical alignment.

This repository serves my bilingual research site on GitHub Pages. It includes five illustrated first-author papers, a rotating 3D hand illustration, a searchable bibliography with BibTeX export, six video demos and a printable CV.

## Updating the site

- Edit the English and Chinese introductions in [profile.html](_includes/profile.html), appointments in [positions.html](_includes/positions.html) and education and honors in [resume.html](_includes/resume.html).
- Update contact and profile links in [_config.yml](_config.yml).
- Keep papers in [works.yml](_data/works.yml) in reverse chronological order. Use the final publication title, author order, venue and DOI. Featured items also include a figure, a caption and a short explanation in each language.
- Maintain video links in [demos.yml](_data/demos.yml). The clips stay on the original hosting services.

The publications page checks public ORCID records in the browser. It shows eligible new records separately from the reviewed list. It never writes to the repository. The site remains readable without JavaScript or an ORCID connection.

## Development

Use `bundle install` and `bundle exec jekyll serve` to preview the site locally. The public pages use the [scholar layout](_layouts/scholar.html). GitHub Pages builds the site from the `master` branch.

The repository originated from [Academic Pages](https://github.com/academicpages/academicpages.github.io), built on [Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes) by Michael Rose. The original [license](LICENSE) is retained. [DM Sans](assets/dm-sans-license.txt) is distributed under the SIL Open Font License. Publication figures belong to their respective authors and publishers.
