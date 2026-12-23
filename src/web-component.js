import React from 'react';
import { createRoot } from 'react-dom/client';
import { DicomViewer } from './components/DicomViewer';
import tailwindStyles from './styles/tailwind.css?inline';

let sharedStyleSheet = null;

function injectStylesIntoShadowRoot(shadowRoot) {
  if (
    typeof CSSStyleSheet !== 'undefined' &&
    'adoptedStyleSheets' in shadowRoot &&
    typeof shadowRoot.adoptedStyleSheets !== 'undefined'
  ) {
    if (!sharedStyleSheet) {
      sharedStyleSheet = new CSSStyleSheet();
      sharedStyleSheet.replaceSync(tailwindStyles);
    }
    shadowRoot.adoptedStyleSheets = [sharedStyleSheet];
  } else {
    const style = document.createElement('style');
    style.textContent = tailwindStyles;
    shadowRoot.appendChild(style);
  }
}

export class MicroPastsDicomViewerElement extends HTMLElement {
  static get observedAttributes() {
    return ['src', 'theme', 'layout', 'preset', 'show-metadata'];
  }

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._mountPoint = null;
    this._root = null;
    this._props = {
      src: '',
      theme: 'dark',
      layout: 'mpr',
      preset: 'bone',
      showMetadata: false,
    };
  }

  connectedCallback() {
    if (!this._mountPoint) {
      injectStylesIntoShadowRoot(this._shadow);
      this._mountPoint = document.createElement('div');
      this._mountPoint.style.width = '100%';
      this._mountPoint.style.height = '100%';
      this._mountPoint.style.display = 'block';
      this._shadow.appendChild(this._mountPoint);
    }

    this._syncFromAttributes();

    if (!this._root) {
      this._root = createRoot(this._mountPoint);
    }
    this._render();
  }

  disconnectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected && this._root) {
        this._root.unmount();
        this._root = null;
      }
    });
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this._syncAttrToProp(name, newValue);
    this._render();
  }

  _syncFromAttributes() {
    for (const attr of MicroPastsDicomViewerElement.observedAttributes) {
      if (this.hasAttribute(attr)) {
        this._syncAttrToProp(attr, this.getAttribute(attr));
      }
    }
  }

  _syncAttrToProp(name, value) {
    switch (name) {
      case 'src':
        this._props.src = value || '';
        break;
      case 'theme':
        this._props.theme = value || 'dark';
        break;
      case 'layout':
        this._props.layout = value || 'mpr';
        break;
      case 'preset':
        this._props.preset = value || 'bone';
        break;
      case 'show-metadata':
        this._props.showMetadata = value === 'true' || value === '';
        break;
      default:
        break;
    }
  }

  // Reactive JavaScript properties
  get src() {
    return this._props.src;
  }
  set src(val) {
    this._props.src = val || '';
    if (val) this.setAttribute('src', val);
    else this.removeAttribute('src');
    this._render();
  }

  get theme() {
    return this._props.theme;
  }
  set theme(val) {
    this._props.theme = val || 'dark';
    this.setAttribute('theme', this._props.theme);
    this._render();
  }

  get layout() {
    return this._props.layout;
  }
  set layout(val) {
    this._props.layout = val || 'mpr';
    this.setAttribute('layout', this._props.layout);
    this._render();
  }

  get preset() {
    return this._props.preset;
  }
  set preset(val) {
    this._props.preset = val || 'bone';
    this.setAttribute('preset', this._props.preset);
    this._render();
  }

  get showMetadata() {
    return this._props.showMetadata;
  }
  set showMetadata(val) {
    this._props.showMetadata = Boolean(val);
    this.setAttribute('show-metadata', String(this._props.showMetadata));
    this._render();
  }

  _emit(eventName, detail) {
    this.dispatchEvent(
      new CustomEvent(eventName, {
        detail,
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this._root) return;
    this._root.render(
      React.createElement(DicomViewer, {
        src: this._props.src,
        theme: this._props.theme,
        layout: this._props.layout,
        preset: this._props.preset,
        showMetadata: this._props.showMetadata,
        onDicomLoaded: (detail) => this._emit('dicom-loaded', detail),
        onSliceChange: (detail) => this._emit('slice-change', detail),
        onPresetChange: (detail) => this._emit('preset-change', detail),
        onDicomError: (detail) => this._emit('dicom-error', detail),
      })
    );
  }
}

export function registerDicomViewer(tagName = 'micropasts-dicom-viewer') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, MicroPastsDicomViewerElement);
  }
}

registerDicomViewer();
