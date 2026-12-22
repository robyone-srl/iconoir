(() => {
  const FIELDS = 'input.iconoir-picker, .iconoir-picker input[type="text"]';
  const ICON_CLASS = /^iconoir-[a-z0-9-]+$/;
  const scriptUrl = document.currentScript.src;

  const assetUrl = (file) => {
    const url = new URL(file, scriptUrl);
    url.search = new URL(scriptUrl).search;
    return url.href;
  };

  let dialogPromise;
  let currentField;

  function element(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  const iconOf = (field) =>
    field.value.split(/\s+/).find((name) => ICON_CLASS.test(name));

  function updateControls(field) {
    const [preview, , clear] = field.nextElementSibling.children;
    const icon = iconOf(field);

    if ((preview.firstChild?.className ?? '') !== (icon ?? '')) {
      preview.replaceChildren(...(icon ? [element('i', { className: icon })] : []));
    }

    clear.hidden = !field.value;
  }

  function setValue(field, value) {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function loadCss() {
    if (!document.getElementById('icnp-icons')) {
      document.head.append(
        element('link', {
          id: 'icnp-icons',
          rel: 'stylesheet',
          href: assetUrl('iconoir.css'),
        }),
      );
    }
  }

  // Also runs on fields added later, e.g. rows of repeatable groups. A cloned
  // row already contains the controls, so they must work without own listeners.
  function initFields() {
    for (const field of document.querySelectorAll(FIELDS)) {
      if (!field.nextElementSibling?.classList.contains('icnp-controls')) {
        loadCss();

        field.after(
          element(
            'div',
            { className: 'icnp-controls' },
            element('span', { className: 'icnp-preview', ariaHidden: 'true' }),
            element('button', {
              type: 'button',
              className: 'button icnp-open',
              textContent: 'Scegli icona',
            }),
            element('button', {
              type: 'button',
              className: 'button-link icnp-clear',
              textContent: 'Rimuovi',
            }),
          ),
        );
      }

      updateControls(field);
    }
  }

  function choose(name) {
    // Keep any extra class typed next to the icon.
    const current = iconOf(currentField);

    setValue(
      currentField,
      current
        ? currentField.value
            .split(/\s+/)
            .map((token) => (token === current ? name : token))
            .join(' ')
        : name,
    );
  }

  async function createDialog() {
    const response = await fetch(assetUrl('icons.json'));

    if (!response.ok)
      throw new Error(`HTTP ${response.status}`);

    const icons = await response.json();
    const categories = [...new Set(icons.map(([, category]) => category))].sort();

    const search = element('input', {
      type: 'search',
      placeholder: 'Cerca in inglese: bone, health, arrow…',
      ariaLabel: 'Cerca icona',
    });

    const variant = element(
      'select',
      { ariaLabel: 'Stile' },
      new Option('Tutti gli stili', ''),
      new Option('Regular', 'regular'),
      new Option('Solid', 'solid'),
    );

    const category = element(
      'select',
      { ariaLabel: 'Categoria' },
      new Option('Tutte le categorie', ''),
      ...categories.map((name) => new Option(name, name)),
    );

    const count = element('span', { role: 'status' });

    const close = element('button', {
      type: 'button',
      className: 'button',
      textContent: 'Chiudi',
    });

    const tiles = icons.flatMap(([name, iconCategory, tags, hasSolid]) =>
      (hasSolid ? ['regular', 'solid'] : ['regular']).map((iconVariant) => {
        const label = iconVariant === 'solid' ? `${name}-solid` : name;

        const node = element(
          'button',
          { type: 'button', className: 'icnp-icon', title: label },
          element('i', { className: `iconoir-${label}` }),
          label,
        );

        node.dataset.icon = `iconoir-${label}`;

        return {
          node,
          variant: iconVariant,
          category: iconCategory,
          text: `${label} ${iconCategory} ${tags}`.toLowerCase(),
        };
      }),
    );

    const grid = element(
      'div',
      { className: 'icnp-grid' },
      ...tiles.map(({ node }) => node),
    );

    const dialog = element(
      'dialog',
      { className: 'icnp-dialog', ariaLabel: 'Scegli icona' },
      element('div', { className: 'icnp-bar' }, search, variant, category, count, close),
      grid,
    );

    const filter = () => {
      const words = search.value.toLowerCase().split(/\s+/);
      let visible = 0;

      for (const tile of tiles) {
        const match
          = (!variant.value || tile.variant === variant.value)
            && (!category.value || tile.category === category.value)
            && words.every((word) => tile.text.includes(word));

        tile.node.hidden = !match;
        visible += match;
      }

      count.textContent = `${visible} icone`;
      grid.scrollTop = 0;
    };

    dialog.addEventListener('input', filter);
    close.addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog)
        dialog.close();
    });

    grid.addEventListener('click', (event) => {
      const tile = event.target.closest('.icnp-icon');

      if (tile) {
        choose(tile.dataset.icon);
        dialog.close();
      }
    });

    filter();
    document.body.append(dialog);

    return dialog;
  }

  async function openDialog(field) {
    dialogPromise ??= createDialog();

    let dialog;

    try {
      dialog = await dialogPromise;
    } catch (error) {
      dialogPromise = undefined;
      // eslint-disable-next-line no-alert
      alert(`Impossibile caricare le icone: ${error.message}`);
      return;
    }

    if (dialog.open)
      return;

    currentField = field;
    const current = iconOf(field);

    for (const tile of dialog.querySelectorAll('.icnp-icon'))
      tile.ariaPressed = String(tile.dataset.icon === current);

    dialog.showModal();
    dialog.querySelector('input').select();
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('.icnp-open, .icnp-clear');

    if (!button)
      return;

    const field = button.parentElement.previousElementSibling;

    if (button.classList.contains('icnp-open')) {
      openDialog(field);
    } else {
      setValue(field, '');
      field.focus();
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.matches?.(FIELDS))
      updateControls(event.target);
  });

  let scheduled = false;

  new MutationObserver(() => {
    if (scheduled)
      return;

    scheduled = true;

    setTimeout(() => {
      scheduled = false;
      initFields();
    }, 50);
  }).observe(document.body, { childList: true, subtree: true });

  initFields();
})();
