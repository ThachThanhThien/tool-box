import { MenuGroup, ToolItem } from '../core/models/menu-item';

export class AppConst {
  static readonly appMenu: MenuGroup[] = [
    {
      name: 'Web Tools',
      categoryKey: 'web-tool',
      isExpanded: true,
      items: [
        {
          name: 'Color Picker',
          routerLink: 'color-picker',
          faIcon: 'fa-solid fa-palette',
          description: 'Pick a color, convert between formats, and check contrast.',
          category: 'Web Tools',
          keywords: ['color', 'hex', 'rgb', 'hsl', 'cmyk', 'hsv', 'contrast', 'palette', 'picker', 'wcag']
        },
        {
          name: 'Base64',
          routerLink: 'base64',
          faIcon: 'fa-solid fa-file-code',
          description: 'Encode and decode Base64 text and files.',
          category: 'Web Tools',
          keywords: ['base64', 'encode', 'decode', 'binary', 'ascii', 'utf8', 'url-safe']
        },
        {
          name: 'JSON Formatter',
          routerLink: 'json-formatter',
          faIcon: 'fa-solid fa-code',
          description: 'Format, validate, and minify JSON.',
          category: 'Web Tools',
          keywords: ['json', 'format', 'prettify', 'beautify', 'minify', 'validate', 'parse', 'tree']
        },
        {
          name: 'URL Encoder',
          routerLink: 'url-encoder',
          faIcon: 'fa-solid fa-link',
          description: 'Encode and decode URLs, and break them into parts.',
          category: 'Web Tools',
          keywords: ['url', 'uri', 'encode', 'decode', 'percent', 'query', 'params', 'escape']
        },
        {
          name: 'Hash Generator',
          routerLink: 'hash-generator',
          faIcon: 'fa-solid fa-hashtag',
          description: 'Get MD5 and SHA hashes of text or a file.',
          category: 'Web Tools',
          keywords: ['hash', 'md5', 'sha', 'sha1', 'sha256', 'sha512', 'checksum', 'digest']
        },
        {
          name: 'UUID Generator',
          routerLink: 'uuid-generator',
          faIcon: 'fa-solid fa-fingerprint',
          description: 'Generate v4 and v7 UUIDs, one or many at a time.',
          category: 'Web Tools',
          keywords: ['uuid', 'guid', 'unique', 'id', 'random', 'v4', 'v7', 'identifier']
        },
        {
          name: 'JWT Decoder',
          routerLink: 'jwt-parser',
          faIcon: 'fa-solid fa-shield-halved',
          description: 'Read a token\'s header, claims, and expiry.',
          category: 'Web Tools',
          keywords: ['jwt', 'token', 'decode', 'header', 'payload', 'signature', 'auth', 'bearer', 'expire']
        },
        {
          name: 'Password Generator',
          routerLink: 'password-generator',
          faIcon: 'fa-solid fa-key',
          description: 'Create strong random passwords.',
          category: 'Web Tools',
          keywords: ['password', 'generator', 'security', 'random', 'pin', 'strong', 'entropy']
        },
        {
          name: 'Keycode Inspector',
          routerLink: 'keycode-info',
          faIcon: 'fa-solid fa-keyboard',
          description: 'Press any key to see its JavaScript key codes.',
          category: 'Web Tools',
          keywords: ['keycode', 'keyboard', 'event', 'ascii', 'key', 'keypress', 'javascript']
        }
      ]
    },
    {
      name: 'Text',
      categoryKey: 'text',
      isExpanded: true,
      items: [
        {
          name: 'Word Counter',
          routerLink: 'word-counter',
          faIcon: 'fa-solid fa-list-ol',
          description: 'Count words and characters, and estimate reading time.',
          category: 'Text',
          keywords: ['word', 'counter', 'character', 'reading time', 'statistics', 'length', 'paragraph']
        },
        {
          name: 'Case Converter',
          routerLink: 'case-converted',
          faIcon: 'fa-solid fa-font',
          description: 'Switch between camelCase, snake_case, UPPERCASE, and more.',
          category: 'Text',
          keywords: ['case', 'converter', 'camelcase', 'snakecase', 'kebab', 'pascal', 'uppercase', 'lowercase']
        },
        {
          name: 'Line Tools',
          routerLink: 'line-tools',
          faIcon: 'fa-solid fa-arrow-down-a-z',
          description: 'Sort lines, remove duplicates, and clean up lists.',
          category: 'Text',
          keywords: ['line', 'sort', 'dedupe', 'duplicate', 'unique', 'trim', 'shuffle', 'reverse', 'list', 'clean']
        },
        {
          name: 'Text Diff',
          routerLink: 'text-diff',
          faIcon: 'fa-solid fa-code-compare',
          description: 'Compare two texts and see what changed.',
          category: 'Text',
          keywords: ['diff', 'compare', 'difference', 'delta', 'merge', 'changes', 'text']
        },
        {
          name: 'Lorem Ipsum',
          routerLink: 'text-generator',
          faIcon: 'fa-solid fa-paragraph',
          description: 'Generate placeholder text.',
          category: 'Text',
          keywords: ['lorem', 'ipsum', 'text', 'generator', 'placeholder', 'dummy', 'copy']
        }
      ]
    },
    {
      name: 'Image',
      categoryKey: 'image',
      isExpanded: true,
      items: [
        {
          name: 'Image Compressor',
          routerLink: 'image-compressor',
          faIcon: 'fa-solid fa-compress',
          description: 'Shrink, resize, and convert images.',
          category: 'Image',
          keywords: ['image', 'compress', 'resize', 'optimize', 'shrink', 'jpeg', 'jpg', 'png', 'webp', 'photo']
        },
        {
          name: 'QR Generator',
          routerLink: 'qr-generator',
          faIcon: 'fa-solid fa-qrcode',
          description: 'Create QR codes for links, Wi-Fi, and contacts.',
          category: 'Image',
          keywords: ['qr', 'qrcode', 'generator', 'barcode', 'scan', 'wifi', 'url']
        },
        {
          name: 'QR Scanner',
          routerLink: 'qr-scanner',
          faIcon: 'fa-solid fa-camera',
          description: 'Scan a QR code with your camera or from an image.',
          category: 'Image',
          keywords: ['qr', 'scanner', 'camera', 'webcam', 'read', 'decode', 'barcode']
        }
      ]
    },
    {
      name: 'Converters',
      categoryKey: 'converter',
      isExpanded: true,
      items: [
        {
          name: 'Unit Converter',
          routerLink: 'unit-converter',
          faIcon: 'fa-solid fa-ruler-combined',
          description: 'Convert length, weight, area, volume, speed, and more.',
          category: 'Converters',
          keywords: ['unit', 'convert', 'length', 'weight', 'mass', 'area', 'volume', 'speed', 'data', 'metric', 'imperial']
        },
        {
          name: 'Temperature',
          routerLink: 'temperature',
          faIcon: 'fa-solid fa-temperature-half',
          description: 'Convert between Celsius, Fahrenheit, Kelvin, and more.',
          category: 'Converters',
          keywords: ['temperature', 'celsius', 'fahrenheit', 'kelvin', 'rankine', 'degrees', 'weather']
        },
        {
          name: 'Timestamp Converter',
          routerLink: 'timestamp-converter',
          faIcon: 'fa-solid fa-hourglass-half',
          description: 'Turn Unix timestamps into dates and back.',
          category: 'Converters',
          keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'iso', 'utc', 'seconds', 'milliseconds']
        },
        {
          name: 'Number Base',
          routerLink: 'number-base',
          faIcon: 'fa-solid fa-calculator',
          description: 'Convert between binary, octal, decimal, and hex.',
          category: 'Converters',
          keywords: ['number', 'base', 'radix', 'binary', 'octal', 'decimal', 'hex', 'hexadecimal']
        },
        {
          name: 'Roman Numerals',
          routerLink: 'roman-number',
          faIcon: 'fa-solid fa-landmark',
          description: 'Convert between Roman numerals and numbers.',
          category: 'Converters',
          keywords: ['roman', 'numeral', 'number', 'converter', 'integer', 'math', 'latin']
        },
        {
          name: 'PDF to Images',
          routerLink: 'pdf-to-img',
          faIcon: 'fa-solid fa-file-pdf',
          description: 'Turn each page of a PDF into an image.',
          category: 'Converters',
          keywords: ['pdf', 'images', 'convert', 'extract', 'pages', 'jpg', 'png']
        },
        {
          name: 'Images to PDF',
          routerLink: 'img-to-pdf',
          faIcon: 'fa-solid fa-file-image',
          description: 'Combine images into one PDF.',
          category: 'Converters',
          keywords: ['images', 'pdf', 'compile', 'convert', 'create', 'merge']
        }
      ]
    },
    {
      name: 'Code',
      categoryKey: 'playground',
      isExpanded: true,
      items: [
        {
          name: 'Regex Tester',
          routerLink: 'regex-tester',
          faIcon: 'fa-solid fa-asterisk',
          description: 'Try a regular expression and see its matches live.',
          category: 'Code',
          keywords: ['regex', 'regexp', 'regular expression', 'pattern', 'match', 'replace', 'test', 'groups']
        },
        {
          name: 'JavaScript Sandbox',
          routerLink: 'js-playground',
          faIcon: 'fa-solid fa-terminal',
          description: 'Run JavaScript and see the console output.',
          category: 'Code',
          keywords: ['javascript', 'js', 'playground', 'sandbox', 'run', 'eval', 'console', 'script']
        },
        {
          name: 'CSS Gradient',
          routerLink: 'css-gradient',
          faIcon: 'fa-solid fa-fill-drip',
          description: 'Design a gradient and copy the CSS.',
          category: 'Code',
          keywords: ['css', 'gradient', 'linear', 'radial', 'background', 'designer', 'styles']
        },
        {
          name: 'JS Snippets',
          routerLink: 'js-snippet',
          faIcon: 'fa-brands fa-js',
          description: 'Handy JavaScript functions to copy and use.',
          category: 'Code',
          keywords: ['snippets', 'javascript', 'functions', 'utils', 'helper', 'code']
        },
        {
          name: 'CSS Snippets',
          routerLink: 'css-snippet',
          faIcon: 'fa-brands fa-css3-alt',
          description: 'Ready-made buttons, loaders, and animations.',
          category: 'Code',
          keywords: ['css', 'snippets', 'buttons', 'loaders', 'animations', 'components']
        }
      ]
    },
    {
      name: 'Everyday',
      categoryKey: 'others',
      isExpanded: true,
      items: [
        {
          name: 'Date Calculator',
          routerLink: 'date-calculator',
          faIcon: 'fa-solid fa-calendar-check',
          description: 'Count the days between dates, or work out your age.',
          category: 'Everyday',
          keywords: ['date', 'calculator', 'age', 'days', 'between', 'difference', 'duration', 'add', 'subtract', 'birthday']
        },
        {
          name: 'World Clock',
          routerLink: 'current-time',
          faIcon: 'fa-solid fa-clock',
          description: 'See the local time, UTC, and week number.',
          category: 'Everyday',
          keywords: ['time', 'clock', 'utc', 'timezone', 'epoch', 'timestamp', 'date']
        },
        {
          name: 'Calendar',
          routerLink: 'calendar',
          faIcon: 'fa-solid fa-calendar-days',
          description: 'View a whole year at a glance.',
          category: 'Everyday',
          keywords: ['calendar', 'month', 'year', 'days', 'schedule', 'date']
        },
        {
          name: 'Stopwatch',
          routerLink: 'stopwatch',
          faIcon: 'fa-solid fa-stopwatch',
          description: 'Time anything and record laps.',
          category: 'Everyday',
          keywords: ['stopwatch', 'timer', 'chrono', 'time', 'lap', 'clock', 'milliseconds']
        },
        {
          name: 'Spin the Wheel',
          routerLink: 'spinning-wheel',
          faIcon: 'fa-solid fa-dharmachakra',
          description: 'Let a wheel pick at random from your list.',
          category: 'Everyday',
          keywords: ['spinning', 'wheel', 'random', 'picker', 'decision', 'raffle', 'draw']
        }
      ]
    }
  ];

  static getAllTools(): ToolItem[] {
    return this.appMenu.flatMap(group => group.items);
  }

  static getToolByLink(link: string): ToolItem | undefined {
    return this.getAllTools().find(t => t.routerLink === link);
  }

  static searchTools(query: string): ToolItem[] {
    const q = query.toLowerCase().trim();
    if (!q) return this.getAllTools();

    const rank = (tool: ToolItem): number => {
      const name = tool.name.toLowerCase();
      if (name.startsWith(q)) return 0;
      if (name.includes(q)) return 1;
      if (tool.keywords.some(k => k.toLowerCase().includes(q))) return 2;
      if (tool.category.toLowerCase().includes(q)) return 3;
      return tool.description.toLowerCase().includes(q) ? 4 : -1;
    };

    return this.getAllTools()
      .map(tool => ({ tool, score: rank(tool) }))
      .filter(entry => entry.score >= 0)
      .sort((a, b) => a.score - b.score)
      .map(entry => entry.tool);
  }
}
