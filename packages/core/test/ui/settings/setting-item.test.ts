import 'src/setup-test-env'
import { registerService, useService } from 'src/common/service'
import type { RemovableTagOptions } from 'src/index'
import { SettingContainer, SettingItem } from 'src/ui/settings/setting-item'
import { describe, expect, it, vi } from 'vitest'


describe('SettingItem.addBadge', () => {
  it('auto-creates a name when none exists', () => {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)

    expect(() => setting.addBadge('v1.0.0')).not.toThrow()

    const name = setting.info.querySelector('.typ-setting-name')! as HTMLElement
    expect(name.textContent).toContain('v1.0.0')
  })

  it('appends a badge to the existing name', () => {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)

    setting.addName('Plugin')
    setting.addBadge('local')

    expect([...setting.info.querySelectorAll('.typ-setting-name')]).toHaveLength(1)
    expect(setting.info.querySelector('.typ-setting-name')!.textContent).toContain('local')
  })

  it('accepts a builder for custom badge content', () => {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)

    setting.addBadge(el => {
      el.classList.add('custom-badge')
      el.textContent = 'custom'
    })

    const badge = setting.info.querySelector('.typ-setting-name code.custom-badge')!
    expect(badge.textContent).toBe('custom')
  })
})

describe('SettingItem builders', () => {
  function create() {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)
    return setting
  }

  it('onunload removes the container', () => {
    const setting = create()

    setting.onunload()

    expect(setting.containerEl.isConnected).toBe(false)
  })

  it('addTitle accepts a string or a builder', () => {
    const setting = create()

    setting.addTitle('Title')
    setting.addTitle(el => { el.textContent = 'Built title' })

    const titles = [...setting.info.querySelectorAll('.typ-setting-title')]
    expect(titles.map(el => el.textContent)).toEqual(['Title', 'Built title'])
  })

  it('addName accepts a string or a builder', () => {
    const setting = create()

    setting.addName('Name')
    expect(setting.name!.textContent).toBe('Name ')
    expect(setting.info.querySelector('.typ-setting-name')).toBe(setting.name)

    setting.addName(el => { el.textContent = 'Built name' })
    expect(setting.name!.textContent).toBe('Built name')
  })

  it('addDescription accepts a string or a builder', () => {
    const setting = create()

    setting.addDescription('plain')
    setting.addDescription(el => { el.append('built') })

    const descriptions = [...setting.info.querySelectorAll('.typ-setting-description')]
    expect(descriptions.map(el => el.textContent)).toEqual(['plain', 'built'])
  })

  it('addCheckbox binds to a settings key', () => {
    const setting = create()
    const settings = {
      get: vi.fn(() => true),
      set: vi.fn(),
    }

    setting.addCheckbox({ settings: settings as any, bindingKey: 'feature' })

    const input = setting.controlsPrefix.querySelector('input')! as HTMLInputElement
    expect(settings.get).toHaveBeenCalledWith('feature')
    expect(input.checked).toBe(true)

    input.checked = false
    input.click()
    expect(settings.set).toHaveBeenCalledWith('feature', true)
  })

  it('addCheckbox accepts a builder', () => {
    const setting = create()
    const build = vi.fn((input: HTMLInputElement) => { input.checked = true })

    setting.addCheckbox(build)

    const input = setting.controlsPrefix.querySelector('input')!
    expect(build).toHaveBeenCalledWith(input)
    expect((input as HTMLInputElement).checked).toBe(true)
  })

  it('addButton builds a button in the controls area', () => {
    const setting = create()

    setting.addButton(button => { button.textContent = 'Run' })

    const button = setting.controls.querySelector('button.typ-button')!
    expect(button.textContent).toBe('Run')
  })

  it('addInput/addText/addTextArea add their controls', () => {
    const setting = create()

    setting.addInput('number', input => { input.value = '42' })
    setting.addText(input => { input.placeholder = 'name' })
    setting.addTextArea(textarea => { textarea.value = 'notes' })

    const [number, text] = setting.controls.querySelectorAll('input')
    expect((number as HTMLInputElement).type).toBe('number')
    expect((number as HTMLInputElement).value).toBe('42')
    expect((text as HTMLInputElement).type).toBe('text')
    expect((text as HTMLInputElement).placeholder).toBe('name')
    expect((setting.info.querySelector('textarea') as HTMLTextAreaElement).value).toBe('notes')
  })

  it('addSelect renders options and wires onchange', () => {
    const setting = create()
    const onchange = vi.fn()

    setting.addSelect({ options: ['a', 'b'], selected: 'b', onchange })

    const select = setting.controls.querySelector('select')! as HTMLSelectElement
    expect([...select.options].map(o => o.value)).toEqual(['a', 'b'])
    expect(select.options[1].selected).toBe(true)

    select.onchange!(new Event('change'))
    expect(onchange).toHaveBeenCalledTimes(1)
  })

  it('addSelect accepts a builder', () => {
    const setting = create()

    setting.addSelect(select => {
      select.append(new Option('x', 'x'))
    })

    expect(setting.controls.querySelector('select')!.options).toHaveLength(1)
  })

  it('addTag prepends a tag and runs the builder', () => {
    const setting = create()

    setting.addTag('alpha', el => el.classList.add('first'))
    setting.addTag('beta')

    const tags = [...setting.controls.querySelectorAll('.typ-tag')]
    expect(tags.map(el => el.textContent?.trim())).toEqual(['beta', 'alpha'])
    expect(tags[1].classList.contains('first')).toBe(true)
  })

  it('addTag renders HTML-looking text as plain text', () => {
    const setting = create()
    const payload = '<img src=x onerror="window.pwned = 1">'

    setting.addTag(payload)

    const tag = setting.controls.querySelector('.typ-tag')!
    expect(tag.querySelector('img')).toBeNull()
    expect(tag.children).toHaveLength(0)
    expect(tag.firstChild!.nodeType).toBe(Node.TEXT_NODE)
    expect(tag.textContent).toBe(`${payload} `)
  })

  it('addRemovableTag removes the tag and calls onClose', () => {
    const setting = create()

    setting.addRemovableTag('alpha')
    const removable = setting.controls.querySelector('.typ-tag.removable')!
    ;(removable.querySelector('.typ-close') as HTMLElement).click()
    expect(removable.isConnected).toBe(false)

    const onClose = vi.fn()
    setting.addRemovableTag('beta', onClose)
    ;(setting.controls.querySelector('.typ-tag.removable .typ-close') as HTMLElement).click()
    expect(onClose).toHaveBeenCalled()
  })

  it('addRemovableTag makes the close control a button that the keyboard can reach', () => {
    const setting = create()

    setting.addRemovableTag({ text: 'alpha', label: 'Drop alpha' })

    const tag = setting.controls.querySelector('.typ-tag.removable')!
    const close = tag.querySelector('.typ-close')!
    expect(close.tagName).toBe('BUTTON')
    expect(close.getAttribute('type')).toBe('button')
    expect(close.getAttribute('aria-label')).toBe('Drop alpha')
    expect((close as HTMLElement).title).toBe('Drop alpha')
    expect(tag.textContent).toContain('alpha')
    expect(tag.textContent).not.toContain('[object Object]')
  })

  it('addRemovableTag names the close button after its text when no label is given', () => {
    const setting = create()

    setting.addRemovableTag('alpha')

    const close = setting.controls.querySelector('.typ-tag.removable .typ-close') as HTMLElement
    expect(close.tagName).toBe('BUTTON')
    expect(close.getAttribute('aria-label')).toBe('Remove alpha')
    expect(close.title).toBe('Remove alpha')
  })

  it('addRemovableTag trims the text for both the tag and its fallback name', () => {
    const setting = create()

    setting.addRemovableTag('  alpha  ')

    const tag = setting.controls.querySelector('.typ-tag.removable')!
    const close = tag.querySelector('.typ-close')!
    expect(tag.firstChild!.textContent).toBe('alpha ')
    expect(close.getAttribute('aria-label')).toBe('Remove alpha')
  })

  it('addRemovableTag with options removes the tag and calls onClose', () => {
    const setting = create()
    const onClose = vi.fn()

    const options: RemovableTagOptions = { text: 'alpha', onClose }
    setting.addRemovableTag(options)
    const removable = setting.controls.querySelector('.typ-tag.removable')!
    ;(removable.querySelector('.typ-close') as HTMLElement).click()

    expect(removable.isConnected).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('addRemovableTag with options falls back to a name and tolerates a missing onClose', () => {
    const setting = create()

    setting.addRemovableTag({ text: 'alpha' })

    const removable = setting.controls.querySelector('.typ-tag.removable')!
    const close = removable.querySelector('.typ-close') as HTMLElement
    expect(close.getAttribute('aria-label')).toBe('Remove alpha')
    expect(() => close.click()).not.toThrow()
    expect(removable.isConnected).toBe(false)
  })

  it('addRemovableTag falls back to a name when the label is empty', () => {
    const setting = create()

    setting.addRemovableTag({ text: 'alpha', label: '' })

    const close = setting.controls.querySelector('.typ-tag.removable .typ-close')!
    expect(close.getAttribute('aria-label')).toBe('Remove alpha')
  })

  it('addRemovableTag keeps the text and onClose form working and names the button', () => {
    const setting = create()
    const onClose = vi.fn()

    setting.addRemovableTag('beta', onClose)

    const close = setting.controls.querySelector('.typ-tag.removable .typ-close') as HTMLElement
    expect(close.getAttribute('aria-label')).toBe('Remove beta')
    close.click()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('addRemovableTag gives each tag its own name', () => {
    const setting = create()

    setting.addRemovableTag('alpha')
    setting.addRemovableTag('beta')

    const names = [...setting.controls.querySelectorAll('.typ-tag.removable .typ-close')]
      .map(el => el.getAttribute('aria-label'))
    expect(names).toEqual(['Remove beta', 'Remove alpha'])
  })

  it('addRemovableTag takes the fallback name from the i18n service', () => {
    const setting = create()
    const original = useService('i18n')

    registerService('i18n', () => ({
      ...original,
      t: { ...original.t, settingItem: { removeTag: '{text} entfernen' } },
    }) as any)
    try {
      setting.addRemovableTag('alpha')

      const close = setting.controls.querySelector('.typ-tag.removable .typ-close')!
      expect(close.getAttribute('aria-label')).toBe('alpha entfernen')
    }
    finally {
      registerService('i18n', () => original)
    }
  })

  it('addRemovableTag still names the close button when the i18n service is unavailable', () => {
    const setting = create()
    const original = useService('i18n')

    registerService('i18n', () => {
      throw new Error('i18n service is not available')
    })
    try {
      expect(() => setting.addRemovableTag('alpha')).not.toThrow()

      const close = setting.controls.querySelector('.typ-tag.removable .typ-close')!
      expect(close.getAttribute('aria-label')).toBe('Remove alpha')
      expect((close as HTMLElement).title).toBe('Remove alpha')

      setting.addRemovableTag({ text: 'beta', label: 'Drop beta' })
      const label = setting.controls.querySelectorAll('.typ-tag.removable .typ-close')[0]
      expect(label.getAttribute('aria-label')).toBe('Drop beta')
    }
    finally {
      registerService('i18n', () => original)
    }
  })

  it('addTable builds an editable table into the container', () => {
    const setting = create()

    setting.addTable(table => {
      expect(table.containerEl.classList.contains('typ-editable-table')).toBe(true)
    })

    expect(setting.containerEl.querySelector('table.typ-editable-table')).not.toBeNull()
  })
})

describe('SettingItem.addSidebarLayout', () => {
  const getItems = (el: HTMLElement) => [...el.querySelectorAll('.typ-nav__item')]

  function setup(items: string[], initialActive?: string) {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)
    const onSelect = vi.fn()
    const layout = setting.addSidebarLayout({ items, initialActive }, ctx => onSelect(ctx))
    return { setting, layout, sidebarEl: setting.info.querySelector('.typ-setting-sidebar')! as HTMLElement, panelEl: setting.info.querySelector('.typ-setting-panel')! as HTMLElement, onSelect }
  }

  it('renders initial items', () => {
    const { sidebarEl } = setup(['a', 'b', 'c'])
    expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a', 'b', 'c'])
  })

  it('panel.addSetting() composes rows into the panel', () => {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)
    let captured: any
    setting.addSidebarLayout({ items: ['a'] }, ctx => captured = ctx)
    expect(captured.panel).toBeDefined()

    captured.panel.addSetting((item: any) => item.addName("Row 1"))
    captured.panel.addSetting((item: any) => item.addDescription("desc 2"))

    const panelEl = setting.info.querySelector('.typ-setting-panel')! as HTMLElement
    expect(panelEl.childElementCount).toBe(2)
    const names = [...panelEl.querySelectorAll('.typ-setting-name')]
    expect(names.map(el => el.textContent)).toEqual(['Row 1 '])
    expect([...panelEl.querySelectorAll('.typ-setting-description')].map(el => el.textContent)).toEqual(['desc 2'])
  })

  it('re-selecting replaces the previous panel content', () => {
    const setting = new SettingItem()
    document.body.append(setting.containerEl)
    const ctxs: any[] = []
    setting.addSidebarLayout({ items: ['a', 'b'] }, ctx => {
      ctxs.push(ctx)
      ctx.panel.addSetting(item => item.addName(`Row ${ctx.item}`))
    })

    // initial selection of 'a' happened; now click 'b' in the sidebar
    const sidebarEl = setting.info.querySelector('.typ-setting-sidebar')! as HTMLElement
    ;(getItems(sidebarEl)[1] as HTMLElement).click()

    expect(ctxs.map(c => c.item)).toEqual(['a', 'b'])
    // 'a''s panel was removed from the DOM, only 'b''s remains
    const names = [...setting.info.querySelectorAll('.typ-setting-panel .typ-setting-name')]
    expect(names.map(el => el.textContent)).toEqual(['Row b '])
  })

  describe('addItem()', () => {
    it('appends a new item to the sidebar', () => {
      const { layout, sidebarEl } = setup(['a'])
      layout.addItem('b')
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a', 'b'])
    })

    it('does not add duplicate items', () => {
      const { layout, sidebarEl } = setup(['a'])
      layout.addItem('a')
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a'])
    })
  })

  describe('removeItem()', () => {
    it('removes a non-active item and keeps the active one', () => {
      const { layout, sidebarEl } = setup(['a', 'b'], 'a')
      layout.removeItem('b')
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a'])
    })

    it('switches to the first item when the active one is removed', () => {
      const { layout, sidebarEl } = setup(['a', 'b'], 'b')
      layout.removeItem('b')
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a'])
      expect(getItems(sidebarEl)[0].classList.contains('active')).toBe(true)
    })

    it('clears the panel when the last item is removed', () => {
      const { layout, sidebarEl, panelEl } = setup(['a'], 'a')
      layout.removeItem('a')
      expect(getItems(sidebarEl)).toHaveLength(0)
      expect(panelEl.childElementCount).toBe(0)
    })

    it('is a no-op for unknown items', () => {
      const { layout, sidebarEl } = setup(['a'])
      layout.removeItem('zzz')
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['a'])
    })
  })

  describe('setItems()', () => {
    it('replaces the item list', () => {
      const { layout, sidebarEl } = setup(['a'])
      layout.setItems(['x', 'y'])
      expect(getItems(sidebarEl).map(el => el.textContent)).toEqual(['x', 'y'])
    })

    it('falls back to the first item when active is missing', () => {
      const { layout, sidebarEl } = setup(['a'], 'a')
      layout.setItems(['b', 'c'])
      expect(getItems(sidebarEl)[0].classList.contains('active')).toBe(true)
    })

    it('clears the sidebar and panel when given an empty list', () => {
      const { layout, sidebarEl, panelEl } = setup(['a'], 'a')
      layout.setItems([])
      expect(getItems(sidebarEl)).toHaveLength(0)
      expect(panelEl.childElementCount).toBe(0)
    })
  })
})

describe('SettingContainer.addSetting() accessible names', () => {
  function add(build: (setting: SettingItem) => void) {
    const host = document.createElement('div')
    document.body.append(host)
    new SettingContainer(host).addSetting(build)
    return host.lastElementChild as HTMLElement
  }

  it('names a control by its row name and describes it by the row description', () => {
    const row = add(setting => {
      setting.addName('Downloader')
      setting.addDescription('Which tool downloads plugins.')
      setting.addSelect(select => select.append(new Option('Typora')))
    })

    const select = row.querySelector('select')!
    const name = row.querySelector('.typ-setting-name')!
    const description = row.querySelector('.typ-setting-description')!
    expect(select.getAttribute('aria-labelledby')).toBe(name.id)
    expect(select.getAttribute('aria-describedby')).toBe(description.id)
    expect(name.id).not.toBe(description.id)
  })

  it('names checkboxes in the prefix column and text inputs alike', () => {
    const row = add(setting => {
      setting.addName('Show ribbon')
      setting.addCheckbox(() => { })
      setting.addText(() => { })
    })

    const name = row.querySelector('.typ-setting-name')!
    for (const control of row.querySelectorAll('input')) {
      expect(control.getAttribute('aria-labelledby')).toBe(name.id)
      expect(control.hasAttribute('aria-describedby')).toBe(false)
    }
  })

  it('gives every row its own ids', () => {
    const first = add(setting => { setting.addName('A'); setting.addText(() => { }) })
    const second = add(setting => { setting.addName('B'); setting.addText(() => { }) })

    expect(first.querySelector('input')!.getAttribute('aria-labelledby'))
      .not.toBe(second.querySelector('input')!.getAttribute('aria-labelledby'))
  })

  it('keeps a label the caller already set', () => {
    const row = add(setting => {
      setting.addName('Search commands')
      setting.addText(input => input.setAttribute('aria-label', 'Search'))
    })

    const input = row.querySelector('input')!
    expect(input.getAttribute('aria-label')).toBe('Search')
    expect(input.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('leaves rows without a name unchanged', () => {
    const row = add(setting => setting.addText(() => { }))

    expect(row.querySelector('input')!.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('does not label buttons, which name themselves', () => {
    const row = add(setting => {
      setting.addName('Plugin list')
      setting.addButton(button => { button.textContent = 'Refresh' })
    })

    expect(row.querySelector('button')!.hasAttribute('aria-labelledby')).toBe(false)
  })
})
