import './setting-item.scss'
import { useService } from 'src/common/service'
import type { Settings } from 'src/settings/settings'
import { View } from "src/ui/common/view"
import { EditableTable } from 'src/ui/components/editable-table'
import { format, html, noop } from 'src/utils'


export class SettingContainer {

  containerEl: HTMLElement

  constructor(el: HTMLElement) {
    this.containerEl = el
  }

  addSetting(build: (setting: SettingItem) => void) {
    const setting = new SettingItem()
    build(setting)
    labelControls(setting)
    this.containerEl.append(setting.containerEl)
  }
}

/** Makes ids unique across every row in the document. */
let labelCount = 0

/**
 * Give the row's form controls the row's name as their accessible name, and
 * its description as their accessible description, so a screen reader
 * announces "Downloader, combo box" rather than an unnamed control. Controls
 * the caller has labelled already keep their label. Buttons are left alone,
 * because their own text names them.
 */
function labelControls(setting: SettingItem) {
  const nameEl = setting.name
  if (!nameEl?.textContent?.trim()) return

  // A plain selector list, not `:is()`, which older macOS WebKit lacks.
  const controls = setting.containerEl.querySelectorAll(['input', 'select', 'textarea']
    .map(tag => `:scope > .typ-setting-controls ${tag}`).join(', '))
  if (!controls.length) return

  const descriptionEl = setting.info.querySelector('.typ-setting-description')
  const id = ++labelCount

  controls.forEach(control => {
    if (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby')) return

    nameEl.id ||= `typ-setting-name-${id}`
    control.setAttribute('aria-labelledby', nameEl.id)

    if (descriptionEl && !control.hasAttribute('aria-describedby')) {
      descriptionEl.id ||= `typ-setting-description-${id}`
      control.setAttribute('aria-describedby', descriptionEl.id)
    }
  })
}

export type RemovableTagOptions = {
  text: string
  onClose?: () => void
  /** Accessible name and tooltip of the close button. Defaults to a localized "Remove {text}". */
  label?: string
}

/** Name for a removable tag's close button, even when i18n is not set up. */
function removableTagLabel(text: string): string {
  try {
    return format(useService('i18n').t.settingItem.removeTag, { text })
  } catch {
    return `Remove ${text}`
  }
}

type SelectOptions = {
  options: string[]
  selected: string
  onchange: (event: Event & { target: HTMLSelectElement }) => void
}

export class SettingItem extends View {

  /**
   * Contain `name` and `description`.
   */
  info: HTMLElement

  name: HTMLElement | undefined

  /**
   * Constrols before `info`.
   */
  controlsPrefix: HTMLElement

  /**
   * Constrols after `info`.
   */
  controls: HTMLElement

  constructor() {
    super()
    this.containerEl = html`<div class="typ-setting-item"></div>`
    this.containerEl.append(
      this.controlsPrefix = html`<div class="typ-setting-controls prefix"></div>`,
      this.info = html`<div class="typ-setting-info"></div>`,
      this.controls = html`<div class="typ-setting-controls postfix"></div>`,
    )
  }

  onunload() {
    this.containerEl.remove()
  }

  addTitle(text: string): void
  addTitle(build: (el: HTMLElement) => void): void
  addTitle(param0: string | ((el: HTMLElement) => void)) {
    const el = html`<h3 class="typ-setting-title"></h3>`

    if (typeof param0 === 'string') {
      el.innerText = `${param0}`
    } else {
      param0(el)
    }

    this.info.append(el)
  }

  addName(name: string): void
  addName(build: (el: HTMLElement) => void): void
  addName(param0: string | ((el: HTMLElement) => void)) {
    const el = html`<div class="typ-setting-name"></div>`

    if (typeof param0 === 'string') {
      el.innerText = `${param0} `
    } else {
      param0(el)
    }

    this.name = el
    this.info.append(el)
  }

  /**
   * Add badge to `name` element.
   */
  addBadge(text: string): void
  addBadge(build: (el: HTMLElement) => void): void
  addBadge(param0: string | ((el: HTMLElement) => void)) {
    if (!this.name) {
      this.addName('')
    }

    const el = html` <code></code>`

    if (typeof param0 === 'string') {
      el.innerHTML = param0
    } else {
      param0(el)
    }

    this.name!.append(el)
  }

  addDescription(description: string): void
  addDescription(build: (div: HTMLElement) => void): void
  addDescription(param0: string | ((div: HTMLElement) => void)) {
    const el = html`<div class="typ-setting-description"></div>`

    if (typeof param0 === 'string') {
      el.innerText = param0
    } else {
      param0(el)
    }

    this.info.append(el)
  }

  addCheckbox(options: { settings: Settings<any>, bindingKey: string }): void
  addCheckbox(build: (checkbox: HTMLInputElement) => void): void
  addCheckbox(param0: { settings: Settings<any>, bindingKey: string } | ((checkbox: HTMLInputElement) => void)) {
    const input = html`<input type="checkbox">` as HTMLInputElement

    if (typeof param0 === 'function') {
      param0(input)
    }
    else {
      const value = param0.settings.get(param0.bindingKey)
      return this.addCheckbox(checkbox => {
        checkbox.checked = value
        checkbox.onclick = () => {
          param0.settings.set(param0.bindingKey, checkbox.checked)
        }
      })
    }

    this.controlsPrefix.append(input)
  }

  addButton(build: (button: HTMLButtonElement) => void) {
    const button = html`<button class="typ-button"></button>` as HTMLButtonElement
    build(button)
    this.controls.append(button)
  }

  addInput(type: string, build: (input: HTMLInputElement) => void) {
    const input = html`<input type="${type}">` as HTMLInputElement
    build(input)
    this.controls.append(input)
  }

  addText(build: (input: HTMLInputElement) => void) {
    this.addInput('text', build)
  }

  addTextArea(build: (input: HTMLTextAreaElement) => void) {
    const text = html`<textarea></textarea>` as HTMLTextAreaElement
    build(text)
    this.info.append(text)
  }

  /**
   * @beta
   */
  addSelect(options: SelectOptions): void
  addSelect(build: (input: HTMLSelectElement) => void): void
  addSelect(param0: SelectOptions | ((input: HTMLSelectElement) => void)) {
    const select = html`<select></select>` as HTMLSelectElement

    if (typeof param0 === 'function') {
      param0(select)
    }
    else {
      select.innerHTML = param0.options.map(o => `<option ${o === param0.selected ? 'selected' : ''}>${o}</option>`).join('')

      select.onchange = param0.onchange as any
    }

    this.controls.append(select)
  }

  addTag(text: string, build?: (el: HTMLElement) => void) {
    const el = html`<div class="typ-tag"></div>`
    el.textContent = `${text} `
    build?.(el)
    this.controls.prepend(el)
  }

  /**
   * Add a tag with a close button that removes it. The close button is a real
   * `<button>`, so it takes keyboard focus like any button (on macOS, when
   * keyboard navigation is turned on) and Enter or Space presses it. `label`
   * names it for screen readers and gives it a tooltip, for example
   * "Remove hotkey Ctrl + K"; without one it is named "Remove {text}" in the
   * user's language, so the button always has a name.
   */
  addRemovableTag(text: string, onClose?: () => void): void
  addRemovableTag(options: RemovableTagOptions): void
  addRemovableTag(param0: string | RemovableTagOptions, onClose?: () => void) {
    const options: RemovableTagOptions = typeof param0 === 'string'
      ? { text: param0, onClose }
      : param0
    const { text: rawText, onClose: handleClose = noop } = options
    const text = rawText.trim()
    const label = options.label || removableTagLabel(text)

    this.addTag(text, el => {
      el.classList.add('removable')

      const close = html`<button type="button" class="typ-icon typ-close"></button>` as HTMLButtonElement
      close.setAttribute('aria-label', label)
      close.title = label
      close.onclick = () => {
        el.remove()
        handleClose()
      }
      el.append(close)
    })
  }

  /**
   * @beta
   */
  addTable(build: (table: EditableTable<any>) => void) {
    const table = new EditableTable()
    build(table)
    this.containerEl.append(table.containerEl)
  }

  /**
   * Add a sidebar + panel layout. The active state is managed internally;
   * `onSelect` receives the selected item, the panel element and a `panel`
   * object supporting `addSetting()` to compose multiple setting rows into it.
   * Returns an object with methods to manage the sidebar list dynamically.
   * @beta
   */
  addSidebarLayout(
    options: { items: string[]; initialActive?: string },
    onSelect: (ctx: { items: string[], item: string; panelEl: HTMLElement; panel: SettingContainer }) => void,
  ): {
    setItems(items: string[]): void
    addItem(item: string): void
    removeItem(item: string): void
  } {
    const layoutEl = html`<div class="typ-setting-sidebar-layout"></div>`
    const sidebarEl = html`<aside class="typ-sidebar typ-setting-sidebar"></aside>`
    const panelEl = html`<div class="typ-setting-panel"></div>`
    layoutEl.append(sidebarEl, panelEl)

    let active = options.initialActive ?? options.items[0]

    const renderSidebar = () => {
      sidebarEl.replaceChildren()
      for (const item of options.items) {
        const el = html`<div class="typ-nav__item"></div>` as HTMLElement
        el.textContent = item
        if (item === active) el.classList.add('active')
        el.onclick = () => select(item)
        sidebarEl.append(el)
      }
    }

    const select = (item: string) => {
      active = item
      renderSidebar()
      panelEl.replaceChildren()
      const panel = new SettingContainer(panelEl)
      onSelect({ items: options.items, item, panelEl, panel })
    }

    renderSidebar()
    if (options.items.length) select(active!)

    this.info.append(layoutEl)

    return {
      setItems(items: string[]) {
        options.items = [...items]
        if (options.items.length) {
          if (!options.items.includes(active)) active = options.items[0]
          select(active)
        } else {
          sidebarEl.replaceChildren()
          panelEl.replaceChildren()
        }
      },
      addItem(item: string) {
        if (!options.items.includes(item)) {
          options.items.push(item)
          renderSidebar()
        }
      },
      removeItem(item: string) {
        const index = options.items.indexOf(item)
        if (index >= 0) {
          options.items.splice(index, 1)
          if (item === active && !options.items.length) {
            renderSidebar()
            panelEl.replaceChildren()
          } else if (item === active) {
            select(options.items[0])
          } else {
            renderSidebar()
          }
        }
      },
    }
  }
}
