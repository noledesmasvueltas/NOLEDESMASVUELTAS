const search = document.querySelector('#article-search');
const topic = document.querySelector('#article-topic');
const status = document.querySelector('#article-status');
const groups = Array.from(document.querySelectorAll('.topic-group'));
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es');

function updateResults() {
  const tokens = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let count = 0;

  for (const group of groups) {
    const themeMatches = !topic.value || group.dataset.topic === topic.value;
    const theme = group.querySelector('h2').textContent;
    let groupCount = 0;
    for (const item of group.querySelectorAll('li')) {
      const searchableText = normalize(item.textContent + ' ' + theme);
      item.hidden = !themeMatches || !tokens.every(token => searchableText.includes(token));
      if (!item.hidden) groupCount++;
    }
    group.hidden = groupCount === 0;
    count += groupCount;
  }

  status.textContent = count === 0
    ? 'No hay resultados.'
    : count === 1 ? '1 resultado' : count + ' resultados';
}

search.addEventListener('input', updateResults);
topic.addEventListener('change', updateResults);
document.querySelector('#clear-search').addEventListener('click', () => {
  search.value = '';
  topic.value = '';
  updateResults();
  search.focus();
});
document.querySelector('.index-controls').hidden = false;
updateResults();
