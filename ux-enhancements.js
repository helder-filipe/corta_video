/* Corta Studio — camada de experiência progressiva.
   Sem dependências e sem alterações ao processamento multimédia. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const main = document.querySelector('main');
  if (!main || !byId('library') || !byId('export')) return;

  // O link de navegação só aparece ao usar o teclado.
  const skip = document.createElement('a');
  skip.href = '#editorPrincipal';
  skip.className = 'skip-link';
  skip.textContent = 'Saltar para o editor';
  document.body.prepend(skip);
  const workspace = document.querySelector('.workspace');
  if (workspace) {
    workspace.id = 'editorPrincipal';
    workspace.tabIndex = -1;
  }

  // Orientação inicial e estado de importação em linguagem clara.
  const intro = document.createElement('p');
  intro.className = 'workflow-hint';
  intro.id = 'workflowHint';
  intro.setAttribute('role', 'status');
  intro.textContent = '1. Importa ficheiros  ·  2. Edita na linha de tempo  ·  3. Exporta o vídeo';
  const importControl = document.querySelector('label.import');
  importControl?.before(intro);

  const updateWorkflow = () => {
    const hasMedia = byId('library')?.querySelector('.library-item, .asset');
    intro.textContent = hasMedia
      ? 'Seleciona um clip para ajustar os cortes. Quando estiver pronto, utiliza «Exportar vídeo».'
      : '1. Importa ficheiros  ·  2. Edita na linha de tempo  ·  3. Exporta o vídeo';
    byId('export').setAttribute('aria-description', hasMedia
      ? 'Abre as opções de exportação do filme.'
      : 'Importa primeiro um vídeo ou imagem para criar um filme.');
  };
  const observer = new MutationObserver(updateWorkflow);
  observer.observe(byId('library'), { childList: true, subtree: false });
  updateWorkflow();

  // Identificação dos painéis, mantendo todos os IDs e controlos originais.
  const libraryPanel = document.querySelector('main > aside:not(.inspector)');
  libraryPanel?.setAttribute('aria-label', 'Biblioteca de ficheiros');
  document.querySelector('.inspector')?.setAttribute('aria-label', 'Painel de ajustes');
  byId('timelineScroll')?.setAttribute('role', 'region');
  byId('timelineScroll')?.setAttribute('aria-label', 'Linha de tempo deslocável horizontalmente');
  byId('timelineScroll')?.setAttribute('tabindex', '0');
  byId('project')?.setAttribute('title', 'Nome do projeto');

  const help = document.createElement('p');
  help.className = 'keyboard-help';
  help.textContent = 'Dica: usa Tab para percorrer os controlos. Ctrl+Z (ou ⌘Z) permite desfazer.';
  document.querySelector('.timeline-help')?.after(help);

  // Ações principais visíveis e identificáveis em ecrãs estreitos.
  const switcher = document.createElement('nav');
  switcher.className = 'mobile-panels';
  switcher.setAttribute('aria-label', 'Navegar entre painéis do editor');
  const panels = [
    {name:'Biblioteca', target:libraryPanel},
    {name:'Editor', target:workspace},
    {name:'Ajustes', target:document.querySelector('.inspector')}
  ];
  for (const [index, panel] of panels.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = panel.name;
    button.setAttribute('aria-pressed', String(index === 1));
    button.addEventListener('click', () => {
      panels.forEach((entry, i) => {
        entry.target?.classList.toggle('mobile-active-panel', i === index);
        switcher.children[i]?.setAttribute('aria-pressed', String(i === index));
      });
      panel.target?.scrollIntoView({block:'start', behavior:'instant'});
    });
    switcher.append(button);
  }
  workspace?.classList.add('mobile-active-panel');
  main.before(switcher);

  // Não ocultar conteúdo ao passar de telemóvel para desktop.
  const mq = window.matchMedia('(max-width: 680px)');
  const syncPanels = () => {
    if (!mq.matches) panels.forEach(entry => entry.target?.classList.remove('mobile-active-panel'));
    else if (!panels.some(entry => entry.target?.classList.contains('mobile-active-panel'))) {
      workspace?.classList.add('mobile-active-panel');
    }
  };
  if (mq.addEventListener) mq.addEventListener('change', syncPanels);
  else if (mq.addListener) mq.addListener(syncPanels);
  syncPanels();

  // Esc activa o fecho nativo dos diálogos. Mantém feedback anunciado sem alertas intrusivos.
  const state = byId('status');
  if (state) {
    state.setAttribute('aria-live', 'polite');
    state.setAttribute('aria-atomic', 'true');
  }
  byId('progress')?.setAttribute('aria-describedby', 'exportStatus');
})();
