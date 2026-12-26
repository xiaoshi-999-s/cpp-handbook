// 编译器级 C++ / CUDA 彩色语法渲染 + 重点加黑加粗（==重点==）挖空标记解析器
(function () {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const CPP_KEYWORDS = new Set([
    'alignas', 'alignof', 'auto', 'bool', 'break', 'case', 'catch', 'char', 'class',
    'concept', 'const', 'consteval', 'constexpr', 'const_cast', 'continue', 'decltype',
    'default', 'delete', 'do', 'double', 'dynamic_cast', 'else', 'enum', 'explicit',
    'extern', 'false', 'final', 'float', 'for', 'friend', 'goto', 'if', 'inline',
    'int', 'long', 'mutable', 'namespace', 'new', 'noexcept', 'nullptr', 'operator',
    'override', 'private', 'protected', 'public', 'reinterpret_cast', 'requires',
    'return', 'short', 'signed', 'sizeof', 'static', 'static_assert', 'static_cast',
    'struct', 'switch', 'template', 'this', 'throw', 'true', 'try', 'typedef',
    'typeid', 'typename', 'union', 'unsigned', 'using', 'virtual', 'void', 'volatile',
    'while', '__global__', '__device__', '__host__', '__shared__'
  ]);

  const CPP_TYPES = new Set([
    'std', 'size_t', 'ptrdiff_t', 'int8_t', 'uint8_t', 'int32_t', 'int64_t',
    'string', 'string_view', 'vector', 'array', 'deque', 'list', 'map', 'multimap',
    'set', 'unordered_map', 'queue', 'stack', 'pair', 'tuple', 'unique_ptr',
    'shared_ptr', 'weak_ptr', 'ostream', 'istream', 'ifstream', 'ofstream', 'fstream',
    'istringstream', 'ostringstream', 'exception', 'runtime_error', 'out_of_range',
    'dim3', 'cudaError_t', 'torch', 'Tensor', 'NULL', 'EOF'
  ]);

  // 单遍词法扫描，防止注释或字符串内部被误着色
  const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[ \t]*[a-zA-Z_]+(?:[ \t]*<[^>\n]+>)?|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xXbB][0-9a-fA-F']+[uUlL]*\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFlLuU]*\b|\b[A-Za-z_]\w*\b)/gm;

  function highlightCpp(code) {
    if (!code) return '';
    let out = '';
    let last = 0;
    TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_RE.exec(code)) !== null) {
      if (m.index > last) out += escapeHtml(code.slice(last, m.index));
      const tok = m[0];
      const end = m.index + tok.length;

      if (tok.startsWith('//') || tok.startsWith('/*')) {
        out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
      } else if (/^[ \t]*#/.test(tok)) {
        out += `<span class="tok-pre">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (CPP_KEYWORDS.has(tok)) {
        out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else if (CPP_TYPES.has(tok)) {
        out += `<span class="tok-type">${escapeHtml(tok)}</span>`;
      } else {
        const rest = code.slice(end, end + 6);
        if (/^[ \t]*\(/.test(rest)) {
          out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
        } else {
          out += escapeHtml(tok);
        }
      }
      last = end;
    }
    if (last < code.length) out += escapeHtml(code.slice(last));
    return out;
  }

  function renderCodeLines(code) {
    return highlightCpp(code)
      .split('\n')
      .map((line, i) => `<div class="code-line"><span class="line-no">${i + 1}</span><span class="line-code">${line || ' '}</span></div>`)
      .join('');
  }

  function formatMath(expr) {
    let s = escapeHtml(expr);
    s = s
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
      .replace(/\\hat\{([^}]+)\}/g, '$1̂')
      .replace(/\\sum/g, '∑')
      .replace(/\\partial/g, '∂')
      .replace(/\\eta/g, 'η')
      .replace(/\\cdot/g, '·')
      .replace(/\\times/g, '×')
      .replace(/\\leftarrow/g, '←')
      .replace(/\\Rightarrow/g, '⇒')
      .replace(/\\log/g, 'log')
      .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
      .replace(/\^([A-Za-z0-9])/g, '<sup>$1</sup>')
      .replace(/_\{([^}]+)\}/g, '<sub>$1</sub>')
      .replace(/_([A-Za-z0-9])/g, '<sub>$1</sub>');
    return `<span style="font-family:var(--font-mono);font-size:0.93em;">${s}</span>`;
  }

  // 解析正文里的 `内联代码`、$数学公式$ 与 ==重点加黑加粗（可一键挖空遮挡）==
  function renderText(text) {
    if (!text) return '';
    const stash = [];
    const put = (html) => {
      const idx = stash.length;
      stash.push(html);
      return `\u0002T${idx}\u0002`;
    };

    let s = String(text);

    // 1. 先保护 `行内代码`（防止代码内的 == 或 = 干扰外部 ==重点== 匹配）
    s = s.replace(/`([^`]+)`/g, (_, c) => put(`<code class="inline-code">${escapeHtml(c)}</code>`));

    // 2. 保护 $数学公式$（防止公式内的 = 干扰外部 ==重点== 匹配）
    s = s.replace(/\$([^$]+)\$/g, (_, expr) => put(formatMath(expr)));

    // 3. 转义剩余纯文本中的 HTML 特殊字符（不影响 = * 与占位符）
    s = escapeHtml(s);

    // 4. 解析 ==重点内容==（支持内部包含单个 = 与受保护的 `code` / $math$）
    s = s.replace(/==([\s\S]+?)==/g, '<span class="key-term" role="button" tabindex="0" title="挖空模式下点击可单独揭晓/重新遮挡">$1</span>');

    // 5. 解析 **加粗**
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // 6. 还原代码与公式占位符
    s = s.replace(/\u0002T(\d+)\u0002/g, (_, i) => stash[Number(i)]);
    return s;
  }

  window.CPP_FMT = {
    escapeHtml,
    highlightCpp,
    renderCodeLines,
    renderText
  };
})();
