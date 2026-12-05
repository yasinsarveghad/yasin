import {relatedGuideContent} from './related-guide-content.mjs';

const chevron = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg>';

export function renderRelatedGuides({ids, lang, t, e, serviceLabel, guidePath, action,
  heading = t('Related guides', 'راهنماهای مرتبط'), read = t('Read the guide', 'خواندن راهنما'),
  contentFor = id => relatedGuideContent[id][lang],
  showGuide = label => t(`Show the guide on ${label}`, `نمایش راهنمای ${label}`),
  readGuide = label => t(`Read the guide on ${label}`, `خواندن راهنمای ${label}`),
}) {
  return `<section class="guide-section guide-related impact-guides" id="related" aria-labelledby="guide-related" data-impact-guides>
    <h2 id="guide-related">${e(heading)}</h2>
    <div class="impact-guides-rail">
      ${ids.map((id,index) => {
        const {display,title,detail} = contentFor(id);
        const panel = `impact-guide-detail-${id}`;
        const selected = index === 0;
        const label = serviceLabel(id);
        const readLabel = readGuide(label);
        const showLabel = showGuide(label);
        return `<article class="impact-guide" data-impact-card${selected ? ' data-active="true"' : ''} aria-labelledby="impact-guide-title-${id}">
          <div class="impact-guide-head">
            <span class="ys-section-tag" data-site-section-tag data-section-icon="book">${e(label)}</span>
            <span class="impact-guide-chevron" aria-hidden="true">${chevron}</span>
          </div>
          <div class="impact-guide-main">
            ${display ? `<span class="impact-guide-display" aria-hidden="true">${e(display)}</span>` : ''}
            <h3 class="impact-guide-title" id="impact-guide-title-${id}">${e(title)}</h3>
          </div>
          <button type="button" class="impact-guide-toggle" aria-label="${e(showLabel)}" aria-expanded="${selected}" aria-controls="${panel}" data-impact-toggle hidden></button>
          <div class="impact-guide-detail" id="${panel}" data-impact-detail>
            <div class="impact-guide-detail-inner">
              <p>${e(detail)}</p>
              ${action(read,guidePath(id,lang),` data-impact-link aria-label="${e(readLabel)}"`)}
            </div>
          </div>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}
