// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.documentElement,
      AF: x0 => x0.clientY,
      AG: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      AH: x0 => x0.minWidth,
      AI: (x0,x1) => { x0.method = x1 },
      AJ: x0 => x0.dataTransfer,
      AK: (x0,x1) => x0.append(x1),
      AL: x0 => x0.parent,
      AM: x0 => x0.groupEnd(),
      AN: x0 => x0.rasterStartMilliseconds,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: x0 => x0.computedStyleMap(),
      BF: x0 => x0.clientX,
      BG: (x0,x1) => x0.forEach(x1),
      BH: x0 => x0.debugSkipFontRetryDelay,
      BI: (x0,x1) => { x0.noValidate = x1 },
      BJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      BK: (x0,x1,x2) => x0.insertRule(x1,x2),
      BL: x0 => x0.opener,
      BM: () => globalThis.console,
      BN: x0 => x0.imageBitmaps,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (x0,x1) => x0.get(x1),
      CF: x0 => x0.changedTouches,
      CG: x0 => x0.name,
      CH: x0 => x0.status,
      CI: x0 => x0.click(),
      CJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      CK: (x0,x1) => x0.add(x1),
      CL: x0 => x0.location,
      CM: x0 => new Blob(x0),
      CN: x0 => x0.canvasKitMaximumSurfaces,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (o, p) => p in o,
      DF: x0 => x0.key,
      DG: x0 => x0.statusText,
      DH: (x0,x1,x2) => x0.set(x1,x2),
      DI: (x0,x1) => x0.getElementsByClassName(x1),
      DJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DL: o => o.byteLength,
      DM: x0 => globalThis.URL.createObjectURL(x0),
      DN: x0 => x0.nextSibling,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: (x0,x1) => { x0.textContent = x1 },
      EF: x0 => x0.identifier,
      EG: x0 => x0.url,
      EH: x0 => x0.arrayBuffer(),
      EI: (x0,x1) => x0.dispatchEvent(x1),
      EJ: (x0,x1) => { x0.dropEffect = x1 },
      EK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      EL: x0 => x0.decode(),
      EM: (x0,x1,x2) => x0.setAttribute(x1,x2),
      EN: (x0,x1) => x0.debug(x1),
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.touches,
      FG: x0 => x0.status,
      FH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      FI: (x0,x1) => x0.createEvent(x1),
      FJ: x0 => x0.offsetY,
      FK: x0 => x0.preventDefault(),
      FL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      FM: (x0,x1) => x0.append(x1),
      FN: x0 => x0.hostElement,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.matches,
      GF: x0 => x0.pressure,
      GG: x0 => x0.getReader(),
      GH: (x0,x1) => x0.fetch(x1),
      GI: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      GJ: x0 => x0.offsetX,
      GK: x0 => x0.createRange(),
      GL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GM: x0 => x0.click(),
      GN: x0 => x0.location,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: (x0,x1) => x0.matchMedia(x1),
      HF: x0 => x0.tiltY,
      HG: x0 => x0.read(),
      HH: x0 => x0.fontFallbackBaseUrl,
      HI: x0 => x0.readText(),
      HJ: x0 => x0.body,
      HK: (x0,x1) => x0.selectNode(x1),
      HL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HM: x0 => x0.remove(),
      HN: (x0,x1) => x0.getModifierState(x1),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: x0 => x0.matches,
      IF: x0 => x0.tiltX,
      IG: x0 => x0.value,
      IH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      II: x0 => x0.clipboard,
      IJ: () => globalThis.document,
      IK: x0 => x0.getSelection(),
      IL: x0 => x0.send(),
      IM: x0 => globalThis.URL.revokeObjectURL(x0),
      IN: x0 => x0.metaKey,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      JF: x0 => x0.pointerType,
      JG: x0 => x0.done,
      JH: x0 => x0.history,
      JI: (x0,x1) => x0.writeText(x1),
      JJ: x0 => x0.naturalHeight,
      JK: x0 => x0.removeAllRanges(),
      JL: x0 => x0.status,
      JM: (x0,x1) => { x0.display = x1 },
      JN: x0 => x0.altKey,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: f => f.dartFunction,
      KF: x0 => x0.pointerId,
      KG: x0 => x0.cancel(),
      KH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      KI: x0 => x0.unlock(),
      KJ: x0 => x0.naturalWidth,
      KK: (x0,x1) => x0.addRange(x1),
      KL: x0 => x0.response,
      KM: x0 => x0.origin,
      KN: x0 => x0.ctrlKey,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: x0 => x0.getCoalescedEvents(),
      LG: x0 => x0.body,
      LH: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      LI: (x0,x1) => x0.lock(x1),
      LJ: (x0,x1) => x0.createElement(x1),
      LK: () => globalThis.window,
      LL: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      LM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LN: x0 => x0.isComposing,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MF: s => s.trimLeft(),
      MG: x0 => x0.headers,
      MH: o => Object.keys(o),
      MI: x0 => x0.orientation,
      MJ: (x0,x1) => { x0.pointerEvents = x1 },
      MK: (x0,x1) => { x0.innerText = x1 },
      ML: (x0,x1) => { x0.responseType = x1 },
      MM: (d, precision) => d.toPrecision(precision),
      MN: x0 => x0.code,
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      NF: s => s.toUpperCase(),
      NG: x0 => x0.signal,
      NH: x0 => x0.state,
      NI: (x0,x1) => x0.querySelector(x1),
      NJ: (x0,x1) => { x0.height = x1 },
      NK: x0 => x0.offsetY,
      NL: () => new XMLHttpRequest(),
      NM: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      NN: x0 => x0.repeat,
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: x0 => x0.hasFocus(),
      OE: (o, i) => o[i],
      OF: x0 => x0.pop(),
      OG: () => typeof dartUseDateNowForTicks !== "undefined",
      OH: x0 => x0.state,
      OI: (x0,x1) => { x0.title = x1 },
      OJ: (x0,x1) => { x0.width = x1 },
      OK: x0 => x0.offsetX,
      OL: x0 => x0.input,
      OM: x0 => x0.reload(),
      ON: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (x0,x1) => x0.closest(x1),
      PE: o => o.length,
      PF: x0 => x0.flags,
      PG: () => Date.now(),
      PH: (x0,x1) => x0.go(x1),
      PI: (x0,x1) => x0.vibrate(x1),
      PJ: x0 => x0.style,
      PK: x0 => x0.button,
      PL: () => globalThis.window.navigator.userAgent,
      PM: x0 => x0.state,
      PN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      QE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      QF: (a, s) => a.join(s),
      QG: () => 1000 * performance.now(),
      QH: x0 => x0.hash,
      QI: x0 => x0.content,
      QJ: (x0,x1) => { x0.src = x1 },
      QK: x0 => x0.classList,
      QL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QM: x0 => x0.history,
      QN: (x0,x1) => x0.appendChild(x1),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: (handle) => clearTimeout(handle),
      RE: x0 => x0.language,
      RF: (x0,x1) => x0.error(x1),
      RG: (x0,x1) => x0.requestAnimationFrame(x1),
      RH: x0 => x0.location,
      RI: x0 => x0.document,
      RJ: () => globalThis.document,
      RK: x0 => x0.sheet,
      RL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      RM: (x0,x1) => { x0.backgroundColor = x1 },
      RN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.maxTouchPoints,
      SE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      SF: () => globalThis.console,
      SG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SH: x0 => x0.search,
      SI: (handle) => clearInterval(handle),
      SJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SK: x0 => x0.head,
      SL: (x0,x1) => x0.closest(x1),
      SM: x0 => x0.appVersion,
      SN: x0 => x0.message,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: x0 => x0.platform,
      TE: () => globalThis.window.FinalizationRegistry,
      TF: s => s.trimRight(),
      TG: x0 => x0.now(),
      TH: x0 => x0.pathname,
      TI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      TJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      TK: (x0,x1,x2) => x0.postMessage(x1,x2),
      TL: x0 => x0.blur(),
      TM: x0 => x0.platform,
      TN: x0 => x0.files,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      UE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UF: x0 => x0.blur(),
      UG: x0 => x0.performance,
      UH: (x0,x1) => x0.querySelectorAll(x1),
      UI: () => Date.now(),
      UJ: x0 => x0.firstElementChild,
      UK: x0 => x0.parent,
      UL: x0 => x0.activeElement,
      UM: (x0,x1) => x0.querySelectorAll(x1),
      UN: (x0,x1) => { x0.multiple = x1 },
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: Date.now,
      VE: x0 => new window.FinalizationRegistry(x0),
      VF: x0 => x0.button,
      VG: x0 => new Uint8Array(x0),
      VH: (x0,x1) => x0.removeProperty(x1),
      VI: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      VJ: x0 => x0.src,
      VK: () => globalThis.window,
      VL: x0 => x0.bytes,
      VM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VN: (x0,x1) => { x0.accept = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (x0,x1) => x0.contains(x1),
      WE: (x0,x1) => x0.unregister(x1),
      WF: (x0,x1) => x0.prepend(x1),
      WG: (x0,x1,x2) => x0.slice(x1,x2),
      WH: (x0,x1) => x0.add(x1),
      WI: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      WJ: x0 => x0.close(),
      WK: (a, l) => a.length = l,
      WL: x0 => x0.measureUserAgentSpecificMemory(),
      WM: (x0,x1) => x0.forEach(x1),
      WN: (x0,x1) => { x0.type = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: (decoder, codeUnits) => decoder.decode(codeUnits),
      XE: x0 => x0.preventDefault(),
      XF: x0 => x0.parentElement,
      XG: (x0,x1) => x0.decode(x1),
      XH: x0 => x0.data,
      XI: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      XJ: x0 => x0.height,
      XK: x0 => x0.protocol,
      XL: x0 => x0.performance,
      XM: x0 => x0.key,
      XN: (x0,x1) => x0.querySelector(x1),
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: true}),
      YE: x0 => x0.parent,
      YF: x0 => x0.innerHeight,
      YG: (x0,x1) => x0.adoptText(x1),
      YH: (x0,x1) => x0.removeAttribute(x1),
      YI: (a, i) => a.splice(i, 1)[0],
      YJ: x0 => x0.width,
      YK: (x0,x1,x2) => x0.close(x1,x2),
      YL: x0 => x0.crossOriginIsolated,
      YM: x0 => x0.metaKey,
      YN: x0 => x0.extraAssets,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: () => new TextDecoder("utf-8", {fatal: false}),
      ZE: x0 => x0.timeStamp,
      ZF: x0 => x0.innerWidth,
      ZG: x0 => x0.first(),
      ZH: (x0,x1) => { x0.value = x1 },
      ZI: x0 => new WeakRef(x0),
      ZJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      ZK: x0 => x0.close(),
      ZL: x0 => x0.isSecureContext,
      ZM: x0 => x0.shiftKey,
      ZN: x0 => x0.fontManifest,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (a, i, v) => a[i] = v,
      aE: (x0,x1) => x0.hasAttribute(x1),
      aF: x0 => x0.height,
      aG: x0 => x0.next(),
      aH: (x0,x1) => { x0.value = x1 },
      aI: x0 => x0.deref(),
      aJ: (x0,x1) => x0.createImageBitmap(x1),
      aK: (x0,x1) => x0.send(x1),
      aL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aM: x0 => x0.repeat,
      aN: x0 => x0.assetManifest,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: x0 => x0.type,
      bF: x0 => x0.width,
      bG: x0 => x0.current(),
      bH: x0 => x0.value,
      bI: () => globalThis.WeakRef,
      bJ: x0 => new Blob(x0),
      bK: () => new Array(),
      bL: x0 => x0.pathname,
      bM: x0 => x0.location,
      bN: x0 => x0.buildConfig,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: (x0,x1) => x0.getModifierState(x1),
      cF: x0 => x0.clientHeight,
      cG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      cH: x0 => x0.selectionDirection,
      cI: (a, i) => a.splice(i, 1),
      cJ: x0 => x0.close(),
      cK: (x0,x1) => new WebSocket(x0,x1),
      cL: x0 => x0.contentWindow,
      cM: x0 => x0.isComposing,
      cN: x0 => x0.length,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dE: x0 => x0.buttons,
      dF: x0 => x0.clientWidth,
      dG: x0 => x0.v8BreakIterator,
      dH: x0 => x0.selectionStart,
      dI: a => a.pop(),
      dJ: x0 => x0.naturalHeight,
      dK: x0 => x0.reason,
      dL: (x0,x1) => { x0.width = x1 },
      dM: x0 => x0.ctrlKey,
      dN: x0 => x0.getReader(),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: (s) => +s,
      eE: x0 => x0.ctrlKey,
      eF: x0 => x0.isConnected,
      eG: () => globalThis.Intl,
      eH: x0 => x0.selectionEnd,
      eI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      eJ: x0 => x0.naturalWidth,
      eK: x0 => x0.code,
      eL: (x0,x1) => { x0.height = x1 },
      eM: x0 => x0.code,
      eN: x0 => x0.value,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      fE: x0 => x0.getBoundingClientRect(),
      fF: x0 => x0.head,
      fG: (x0,x1) => x0.segment(x1),
      fH: x0 => x0.value,
      fI: x0 => x0.id,
      fJ: (x0,x1) => { x0.src = x1 },
      fK: (o, t) => typeof o === t,
      fL: (x0,x1) => { x0.border = x1 },
      fM: x0 => x0.altKey,
      fN: x0 => x0.done,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: s => s.trim(),
      gE: x0 => x0.y,
      gF: (x0,x1) => { x0.content = x1 },
      gG: x0 => x0.index,
      gH: x0 => x0.selectionDirection,
      gI: x0 => x0.offsetHeight,
      gJ: x0 => x0.displayHeight,
      gK: x0 => x0.data,
      gL: x0 => x0.style,
      gM: (x0,x1) => x0.execCommand(x1),
      gN: x0 => x0.read(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.classList,
      hE: x0 => x0.x,
      hF: (x0,x1) => { x0.name = x1 },
      hG: x0 => x0.next(),
      hH: x0 => x0.selectionStart,
      hI: x0 => x0.offsetWidth,
      hJ: x0 => x0.displayWidth,
      hK: x0 => x0.readyState,
      hL: (x0,x1) => { x0.value = x1 },
      hM: x0 => x0.keyCode,
      hN: x0 => x0.body,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.relatedTarget,
      iE: x0 => x0.top,
      iF: (x0,x1) => x0.removeChild(x1),
      iG: x0 => x0.value,
      iH: x0 => x0.selectionEnd,
      iI: x0 => x0.stopPropagation(),
      iJ: x0 => x0.duration,
      iK: (x0,x1) => { x0.binaryType = x1 },
      iL: x0 => x0.sandbox,
      iM: (x0,x1) => x0.getItem(x1),
      iN: (x0,x1) => new OffscreenCanvas(x0,x1),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.left,
      jF: x0 => x0.firstChild,
      jG: x0 => x0.done,
      jH: (x0,x1) => { x0.name = x1 },
      jI: x0 => x0.disabled,
      jJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      jK: x0 => ({withCredentials: x0}),
      jL: (x0,x1) => { x0.allow = x1 },
      jM: x0 => x0.localStorage,
      jN: x0 => x0.assetBase,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.scrollTop,
      kF: x0 => x0.viewConstraints,
      kG: (o, m, a) => o[m].apply(o, a),
      kH: (x0,x1) => { x0.placeholder = x1 },
      kI: (x0,x1) => { x0.min = x1 },
      kJ: (x0,x1) => x0.decode(x1),
      kK: (x0,x1) => new EventSource(x0,x1),
      kL: (x0,x1) => { x0.src = x1 },
      kM: (x0,x1,x2) => x0.setItem(x1,x2),
      kN: x0 => x0.loader,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.offsetTop,
      lF: x0 => x0.hostElement,
      lG: x0 => x0.iterator,
      lH: (x0,x1) => { x0.autocomplete = x1 },
      lI: (x0,x1) => { x0.max = x1 },
      lJ: x0 => x0.image,
      lK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lL: (x0,x1) => x0.createElement(x1),
      lM: x0 => ({body: x0}),
      lN: () => globalThis._flutter,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.scrollLeft,
      mF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mG: () => globalThis.Symbol,
      mH: (x0,x1) => { x0.type = x1 },
      mI: (x0,x1) => { x0.disabled = x1 },
      mJ: x0 => x0.close(),
      mK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mM: (x0,x1) => new Notification(x0,x1),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: (a, l) => a.length = l,
      nE: x0 => x0.offsetLeft,
      nF: x0 => ({runApp: x0}),
      nG: (x0,x1) => new Intl.Segmenter(x0,x1),
      nH: (x0,x1) => { x0.name = x1 },
      nI: (x0,x1) => { x0.scrollLeft = x1 },
      nJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      nK: x0 => x0.close(),
      nL: x0 => x0.userAgent,
      nM: x0 => x0.close(),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => x0.disconnect(),
      oE: x0 => x0.offsetParent,
      oF: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      oG: x0 => x0.Segmenter,
      oH: (x0,x1) => { x0.placeholder = x1 },
      oI: (x0,x1) => { x0.spellcheck = x1 },
      oJ: x0 => new window.ImageDecoder(x0),
      oK: (x0,x1,x2) => ({method: x0,body: x1,credentials: x2}),
      oL: x0 => x0.navigator,
      oM: () => globalThis.Notification.requestPermission(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => new Intl.Locale(x0),
      pE: x0 => x0.offsetY,
      pF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      pG: x0 => x0.buffer,
      pH: (x0,x1) => { x0.scrollTop = x1 },
      pI: (x0,x1) => { x0.disabled = x1 },
      pJ: x0 => x0.name,
      pK: (x0,x1,x2) => x0.fetch(x1,x2),
      pL: (x0,x1) => x0.readAsArrayBuffer(x1),
      pM: (x0,x1) => x0.removeChild(x1),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.region,
      qE: x0 => x0.offsetX,
      qF: (o, p) => p in o,
      qG: x0 => x0.wasmMemory,
      qH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      qI: x0 => x0.preventDefault(),
      qJ: x0 => x0.repetitionCount,
      qK: () => new MessageChannel(),
      qL: () => new XMLHttpRequest(),
      qM: x0 => x0.parentNode,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.script,
      rE: (o, p, r) => o.replace(p, () => r),
      rF: x0 => x0.groups,
      rG: () => globalThis.window._flutter_skwasmInstance,
      rH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      rI: (x0,x1) => x0.item(x1),
      rJ: x0 => x0.frameCount,
      rK: (x0,x1) => ({action: x0,port: x1}),
      rL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      rM: x0 => x0.baseURI,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.language,
      sE: (o, p, r) => o.replaceAll(p, () => r),
      sF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      sG: () => new TextDecoder(),
      sH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      sI: () => new FileReader(),
      sJ: x0 => x0.selectedTrack,
      sK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sL: x0 => x0.send(),
      sM: (x0,x1) => x0.replace(x1),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: x0 => x0.languages,
      tE: x0 => x0.deltaMode,
      tF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      tG: (map, o, v) => map.set(o, v),
      tH: x0 => x0.keyCode,
      tI: (x0,x1) => x0.readAsText(x1),
      tJ: x0 => x0.completed,
      tK: (x0,x1) => x0.postMessage(x1),
      tL: x0 => x0.type,
      tM: (x0,x1) => x0.warn(x1),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (x0,x1) => x0.observe(x1),
      uE: x0 => x0.deltaY,
      uF: (a, b) => a == b ? 0 : (a > b ? 1 : -1),
      uG: (map, o) => map.get(o),
      uH: (x0,x1) => x0.scrollIntoView(x1),
      uI: x0 => x0.lastModified,
      uJ: x0 => x0.ready,
      uK: x0 => x0.close(),
      uL: x0 => x0.response,
      uM: (x0,x1) => x0.error(x1),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vE: x0 => x0.deltaX,
      vF: x0 => x0.abort(),
      vG: () => new WeakMap(),
      vH: x0 => x0.multiViewEnabled,
      vI: x0 => x0.name,
      vJ: x0 => x0.tracks,
      vK: (x0,x1) => { x0.onmessage = x1 },
      vL: (x0,x1) => { x0.responseType = x1 },
      vM: (x0,x1) => x0.transferFromImageBitmap(x1),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => new ResizeObserver(x0),
      wE: x0 => x0.wheelDeltaY,
      wF: () => new AbortController(),
      wG: (d, digits) => d.toFixed(digits),
      wH: (x0,x1) => x0.replaceWith(x1),
      wI: x0 => x0.result,
      wJ: () => globalThis.window.ImageDecoder,
      wK: x0 => x0.port1,
      wL: x0 => x0.vendor,
      wM: (x0,x1) => x0.getContext(x1),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: (x0,x1) => x0.getPropertyValue(x1),
      xE: x0 => x0.wheelDeltaX,
      xF: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      xG: x0 => x0.maxHeight,
      xH: (x0,x1) => { x0.className = x1 },
      xI: x0 => x0.type,
      xJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      xK: (x0,x1,x2,x3) => x0.postMessage(x1,x2,x3),
      xL: x0 => x0.size,
      xM: (x0,x1) => { x0.height = x1 },
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => globalThis.parseFloat(x0),
      yE: x0 => x0.bottom,
      yF: (x0,x1) => globalThis.fetch(x0,x1),
      yG: x0 => x0.maxWidth,
      yH: (x0,x1) => { x0.tabIndex = x1 },
      yI: x0 => x0.length,
      yJ: (a, s, e) => a.slice(s, e),
      yK: x0 => x0.port2,
      yL: (x0,x1) => x0.groupCollapsed(x1),
      yM: (x0,x1) => { x0.width = x1 },
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: (x0,x1) => x0.getComputedStyle(x1),
      zE: x0 => x0.right,
      zF: (x0,x1) => x0.get(x1),
      zG: x0 => x0.minHeight,
      zH: (x0,x1) => { x0.action = x1 },
      zI: x0 => x0.files,
      zJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zK: x0 => x0.length,
      zL: (x0,x1) => x0.log(x1),
      zM: x0 => x0.rasterEndMilliseconds,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
