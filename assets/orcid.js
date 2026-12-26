// Only surface public, DOI-bearing publications in addition to the curated catalog.
// Roles, contact information and featured papers stay under the author's control.
(async () => {
  const box = document.querySelector('#updates');
  const normalize = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const titles = new Set(Array.from(document.querySelectorAll('.paper h3 [lang=en]'), h=>normalize(h.textContent)));
  const dois = new Set(Array.from(document.querySelectorAll('a[href^="https://doi.org/"]'), a=>a.pathname.slice(1).toLowerCase()));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const r = await fetch('https://pub.orcid.org/v3.0/0000-0001-6836-284X/works', {
      headers:{Accept:'application/json'}, credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal
    });
    if (!r.ok) return;
    const data = await r.json();
    const additions = [];
    for (const group of data.group) {
      const work = group['work-summary']?.[0];
      if (work?.visibility !== 'public' || !['journal-article','conference-paper'].includes(work.type)) continue;
      const title = work.title?.title?.value?.trim();
      const year = work['publication-date']?.year?.value;
      const ids = work['external-ids']?.['external-id'] || [];
      const doi = ids.find(x => x['external-id-type'] === 'doi' && x['external-id-relationship'] === 'self')?.['external-id-value']?.toLowerCase();
      if (!title || !/^10\.\d{4,9}\/[-._()/:a-z0-9]+$/.test(doi) || !/^\d{4}$/.test(year)) continue;
      if (dois.has(doi) || titles.has(normalize(title)) || !/\b(hand|gait|optics|laser|gesture|mesh|face|photometric|resonator)\b/i.test(title)) continue;
      if (Number(year)<2026 || Number(year)>new Date().getFullYear()+1) continue;
      const link = document.createElement('a');
      link.href = 'https://doi.org/' + doi;
      link.textContent = year + ' · ' + title;
      additions.push(link);
      titles.add(normalize(title));
      dois.add(doi);
    }
    if (!additions.length) return;
    const heading = document.createElement('strong');
    heading.innerHTML = '<span lang="en">New on ORCID</span><span lang="zh">ORCID 新增成果</span>';
    box.append(heading, ...additions);
    box.hidden = false;
  } catch {
    // The full static bibliography works offline and when ORCID is unavailable.
  } finally {
    clearTimeout(timer);
  }
})();
