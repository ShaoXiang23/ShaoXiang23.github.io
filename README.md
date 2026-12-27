# Shaoxiang Guo · 郭少翔

[Academic homepage](https://shaoxiang23.github.io/) · [Publications](https://shaoxiang23.github.io/publications/) · [CV](https://shaoxiang23.github.io/cv/) · [English PDF](files/Shaoxiang-Guo-CV-EN.pdf) · [中文简历](files/Shaoxiang-Guo-CV-ZH.pdf) · [ORCID](https://orcid.org/0000-0001-6836-284X)

I am a postdoctoral researcher at Zhejiang University. My research interests include multimodal learning, especially audio and video.

This repository serves my bilingual research site on GitHub Pages. It includes a photographic timeline, two interactive examples from published papers, five first-author papers, a searchable bibliography with BibTeX export, six annotated video demos, a printable CV and a [West Lake photo album](https://shaoxiang23.github.io/photos/).

## Updating the site

- Edit the English and Chinese introductions in [profile.html](_includes/profile.html), appointments in [positions.html](_includes/positions.html) and education in [resume.html](_includes/resume.html). The homepage and CV share [honors.html](_includes/honors.html).
- Update contact and profile links in [_config.yml](_config.yml).
- Keep papers in [works.yml](_data/works.yml) in reverse chronological order. Use the final publication title, author order, venue and DOI. Keep the publisher’s capitalization in `title` for BibTeX. If the English title needs a different capitalization on the site, set `display_title` in title case and retain the spelling of method names and acronyms. The CV uses the same display title. The [homepage index](_includes/selected.html) lists five first-author papers and links to their records in the [bibliography](_includes/bibliography.html). Keep publication IDs stable so that links to individual papers keep working. Add the figure, caption and short description to the publication data for each selected paper. The bibliography can export all filtered records as BibTeX.
- Maintain video links in [demos.yml](_data/demos.yml). The clips stay on the original hosting services.
- The photo album uses [photos.yml](_data/photos.yml) and two web sizes per photograph in [images/hangzhou](images/hangzhou). Each file name ends in the length of its longer side in pixels.

The publications page checks public ORCID records in the browser. It shows new DOI records in selected past research areas separately from the reviewed list. Other records remain available through the ORCID link. It never writes to the repository. The site remains readable without JavaScript or an ORCID connection.

## Curriculum vitae

The two PDFs and the [web CV](https://shaoxiang23.github.io/cv/) share the same template, citations and awards. After updating the CV, serve the site locally with Jekyll. In a second terminal with Python, Playwright, PyMuPDF and Chromium installed, run `python _tools/export_cv.py`. Use `--browser` to select a Chromium executable. Review both PDFs in `files/` before committing them. The Chinese edition retains the published paper titles in English.

## Local time and page views

The clock and calendar follow Hangzhou time. Weather estimates use fixed city coordinates and are cached for 15 minutes. [Open-Meteo](https://open-meteo.com/) provides the data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Weather codes are translated into short labels. The site does not request a visitor’s location.

The production footer uses a single [Hits.sh](https://hits.sh/privacy/) image for aggregate page views. It skips automated browsers and visitors with Do Not Track or Global Privacy Control enabled. The count can be affected by refreshes, caching and blocking. It does not measure unique visitors.

## Development

Use `bundle install` and `bundle exec jekyll serve` to preview the site locally. The public pages use the [scholar layout](_layouts/scholar.html). GitHub Pages builds the site from the `master` branch.

The repository originated from [Academic Pages](https://github.com/academicpages/academicpages.github.io), built on [Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes) by Michael Rose. The original [license](LICENSE) is retained. [DM Sans](assets/dm-sans-license.txt) and [Newsreader](assets/newsreader-license.txt) are distributed under the SIL Open Font License. Publication figures belong to their respective authors and publishers.

## Image credits

- The PS-HPME architecture diagram is [Fig. 2, Guo et al., Knowledge-Based Systems 339, 115583 (2026)](https://doi.org/10.1016/j.knosys.2026.115583). Both image sizes are served by Elsevier. The two-hand reconstruction video is a separate demonstration.

- *Snow at West Lake* photographs © Shaoxiang Guo, December 2026.
- [South Gate of Zhejiang University Zijingang Campus](https://commons.wikimedia.org/wiki/File:South_Gate_of_Zhejiang_University_Zijingang_Campus.jpg) by 星幻丶碎梦, [Edinburgh panorama](https://commons.wikimedia.org/wiki/File:Edinburgh_panorama_2014-07-06_%2802%29.jpg) by Katie Chan, and [Yushan Campus from Signal Hill](https://commons.wikimedia.org/wiki/File:从信号山旋转观景楼看中国海洋大学鱼山校区.jpg) by Sprt98. The three photographs and their display crops are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Laser experiment details are display crops from [Figure 10, Guo, Risbridger et al., Pattern Recognition (2026)](https://doi.org/10.1016/j.patcog.2026.113145), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Joint order follows [Figure 2, Guo et al., ACM Multimedia (2023)](https://arxiv.org/pdf/2309.16140#page=2).
- Marks are used to identify the institutions in my career history. They belong to [Zhejiang University](https://www.zju.edu.cn/), [The National Robotarium](https://thenationalrobotarium.com/), [Heriot-Watt University](https://www.hw.ac.uk/), [The University of Edinburgh](https://www.ed.ac.uk/) and [Ocean University of China](https://www.ouc.edu.cn/).
