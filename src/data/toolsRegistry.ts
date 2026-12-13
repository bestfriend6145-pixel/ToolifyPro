export type CategoryId =
  | 'text-tools'
  | 'image-tools'
  | 'pdf-tools'
  | 'calculators'
  | 'developer-tools'
  | 'other-tools';

export interface ToolCategory {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  categoryId: CategoryId;
  iconName: string;
  isPopular?: boolean;
  isRecent?: boolean;
  keywords: string[];
  howToSteps: string[];
  faqs: ToolFaq[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words, analyze character limits, convert letter cases, and clean messy whitespace.',
    iconName: 'Type',
  },
  {
    id: 'image-tools',
    name: 'Image Tools',
    shortName: 'Images',
    description: 'Compress, resize, and convert JPG and PNG images directly in your browser.',
    iconName: 'Image',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: 'Merge multiple PDFs, split pages cleanly, and turn images into PDF documents.',
    iconName: 'FileText',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Compute exact age, percentages, BMI health metrics, and shopping discounts.',
    iconName: 'Calculator',
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'Format JSON, prettify HTML, and encode or decode Base64 and URLs cleanly.',
    iconName: 'Code2',
  },
  {
    id: 'other-tools',
    name: 'Utility & Other Tools',
    shortName: 'Utilities',
    description: 'Generate QR codes, cryptographic passwords, random numbers, and unit conversions.',
    iconName: 'Wrench',
  },
];

export const TOOLS_LIST: ToolDefinition[] = [
  // Text Tools
  {
    slug: 'word-counter',
    title: 'Word Counter',
    shortDescription: 'Count words, sentences, paragraphs, reading time, and keyword density instantly.',
    longDescription:
      'Analyze any article, essay, or social post in real time. Get accurate counts for words, characters, sentences, paragraphs, estimated reading and speaking times, and top repeated keywords.',
    categoryId: 'text-tools',
    iconName: 'AlignLeft',
    isPopular: true,
    keywords: ['word count', 'word counter', 'reading time', 'text analyzer', 'essay counter'],
    howToSteps: [
      'Type or paste your text into the editor area above.',
      'Review live word, character, sentence, and paragraph statistics.',
      'Check the keyword frequency table or copy your formatted text with one click.',
    ],
    faqs: [
      {
        question: 'Does the Word Counter store my text?',
        answer: 'No. Everything is analyzed directly inside your browser memory and never leaves your device.',
      },
      {
        question: 'How is reading time calculated?',
        answer: 'Reading time uses a standard pace of 200 words per minute, and speaking time uses 130 words per minute.',
      },
    ],
  },
  {
    slug: 'character-counter',
    title: 'Character Counter',
    shortDescription: 'Measure total characters, byte size, and social media or SEO length limits.',
    longDescription:
      'Track exact character counts with and without spaces alongside UTF-8 byte size and visual limit meters for X (Twitter), Instagram captions, SEO meta titles, meta descriptions, and SMS.',
    categoryId: 'text-tools',
    iconName: 'Hash',
    keywords: ['character count', 'letter counter', 'twitter limit', 'meta description length'],
    howToSteps: [
      'Paste or write your copy into the text input box.',
      'Monitor total characters, characters without spaces, and UTF-8 byte size.',
      'Use the platform limit bars to confirm your text fits SEO or social guidelines.',
    ],
    faqs: [
      {
        question: 'Are spaces and line breaks counted as characters?',
        answer: 'Yes, total characters include spaces and line breaks, and we also show a separate count excluding spaces.',
      },
    ],
  },
  {
    slug: 'case-converter',
    title: 'Case Converter',
    shortDescription: 'Switch text between UPPERCASE, lowercase, Title Case, camelCase, and snake_case.',
    longDescription:
      'Transform plain text or variable names across 11 formatting styles including Sentence case, Title Case, UPPERCASE, lowercase, camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE.',
    categoryId: 'text-tools',
    iconName: 'CaseSensitive',
    isPopular: true,
    keywords: ['case converter', 'uppercase', 'lowercase', 'title case', 'camelcase', 'snake case'],
    howToSteps: [
      'Enter or paste your text in the input area.',
      'Click any target case button such as Title Case, UPPERCASE, or snake_case.',
      'Copy the converted text to your clipboard or download it as a .txt file.',
    ],
    faqs: [
      {
        question: 'Can I convert programmer variable formats too?',
        answer: 'Yes. camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE are all supported.',
      },
    ],
  },
  {
    slug: 'remove-extra-spaces',
    title: 'Remove Extra Spaces',
    shortDescription: 'Strip duplicate spaces, trailing whitespace, tabs, and empty lines cleanly.',
    longDescription:
      'Clean up messy copied text from PDFs, emails, or spreadsheets by collapsing multiple spaces, trimming line ends, converting tabs, or removing blank lines in one step.',
    categoryId: 'text-tools',
    iconName: 'Eraser',
    isRecent: true,
    keywords: ['remove extra spaces', 'whitespace cleaner', 'trim text', 'remove blank lines'],
    howToSteps: [
      'Paste your messy text into the editor.',
      'Toggle the cleanup options you want such as Collapse Spaces or Remove Blank Lines.',
      'Click Clean Text and copy or download the sanitized output.',
    ],
    faqs: [
      {
        question: 'Will single spaces between words be preserved?',
        answer: 'Yes. Collapsing extra spaces keeps one clean space between words while removing duplicates.',
      },
    ],
  },

  // Image Tools
  {
    slug: 'image-compressor',
    title: 'Image Compressor',
    shortDescription: 'Reduce JPG, PNG, and WebP file sizes in your browser with adjustable quality.',
    longDescription:
      'Shrink image file sizes for faster websites and emails without uploading anything to external servers. Adjust compression quality interactively and compare file size savings before downloading.',
    categoryId: 'image-tools',
    iconName: 'Minimize2',
    isPopular: true,
    keywords: ['compress image', 'image optimizer', 'reduce photo size', 'webp compressor'],
    howToSteps: [
      'Drop or upload a JPG, PNG, or WebP image file.',
      'Adjust the quality slider and choose your desired output format.',
      'Inspect the compressed file size savings and click Download.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to a server?',
        answer: 'Never. All compression happens locally via HTML5 Canvas inside your browser.',
      },
    ],
  },
  {
    slug: 'image-resizer',
    title: 'Image Resizer',
    shortDescription: 'Resize photos to exact pixel dimensions or social presets with aspect ratio lock.',
    longDescription:
      'Change image width and height cleanly by exact pixels, percentage scale, or ready-made presets like 1080×1080 and 1920×1080 while keeping proportions intact.',
    categoryId: 'image-tools',
    iconName: 'Maximize2',
    keywords: ['resize image', 'image dimensions', 'crop scale', 'photo resizer'],
    howToSteps: [
      'Upload the image you want to resize.',
      'Enter new width or height values or pick a quick preset size.',
      'Click Resize & Preview, then download the updated image.',
    ],
    faqs: [
      {
        question: 'How do I prevent image distortion?',
        answer: 'Keep Lock Aspect Ratio enabled so height automatically updates when you edit width, and vice versa.',
      },
    ],
  },
  {
    slug: 'jpg-to-png',
    title: 'JPG to PNG Converter',
    shortDescription: 'Convert JPG or JPEG images to lossless PNG files individually or in batches.',
    longDescription:
      'Transform JPEG photographs and graphics into standard lossless PNG images directly inside your browser with instant previews and single-click downloads.',
    categoryId: 'image-tools',
    iconName: 'FileImage',
    keywords: ['jpg to png', 'jpeg to png', 'image converter'],
    howToSteps: [
      'Select or drop one or more JPG/JPEG files.',
      'Wait a fraction of a second for local browser conversion.',
      'Download each converted PNG file directly.',
    ],
    faqs: [
      {
        question: 'Can I convert multiple JPG files at once?',
        answer: 'Yes. Select multiple JPG files and download each converted PNG immediately.',
      },
    ],
  },
  {
    slug: 'png-to-jpg',
    title: 'PNG to JPG Converter',
    shortDescription: 'Convert PNG images to lightweight JPG with custom transparency fill color.',
    longDescription:
      'Convert heavy PNG files into compact JPG images. Choose a background fill color for transparent areas and control output JPEG quality.',
    categoryId: 'image-tools',
    iconName: 'ImagePlus',
    isRecent: true,
    keywords: ['png to jpg', 'png to jpeg', 'convert png', 'transparent background fill'],
    howToSteps: [
      'Upload your PNG image file.',
      'Pick a background color for transparent pixels and adjust JPG quality.',
      'Download the lightweight .jpg file.',
    ],
    faqs: [
      {
        question: 'What happens to transparent areas in a PNG?',
        answer: 'Since JPG does not support transparency, transparent pixels are filled with your chosen background color (white by default).',
      },
    ],
  },

  // PDF Tools
  {
    slug: 'merge-pdf',
    title: 'Merge PDF',
    shortDescription: 'Combine multiple PDF documents into a single ordered PDF file locally.',
    longDescription:
      'Upload two or more PDF files, arrange them in the exact order you want, verify page counts, and merge them into a single downloadable PDF completely inside your browser.',
    categoryId: 'pdf-tools',
    iconName: 'Files',
    isPopular: true,
    keywords: ['merge pdf', 'combine pdf', 'join pdf files', 'pdf merger'],
    howToSteps: [
      'Upload two or more PDF files from your device.',
      'Reorder the files using the up and down arrows.',
      'Click Merge PDFs and download the combined document.',
    ],
    faqs: [
      {
        question: 'Is there a file privacy risk when merging confidential PDFs?',
        answer: 'No. Merging runs 100% locally in your browser using client-side PDF processing—files are never uploaded anywhere.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    title: 'Split PDF',
    shortDescription: 'Extract specific page ranges or split every PDF page into separate files.',
    longDescription:
      'Break a multi-page PDF into smaller documents. Extract custom page ranges such as "1-3, 5" into a new PDF or split every page into individual PDFs packaged in a ZIP archive.',
    categoryId: 'pdf-tools',
    iconName: 'Scissors',
    isRecent: true,
    keywords: ['split pdf', 'extract pdf pages', 'separate pdf', 'pdf splitter'],
    howToSteps: [
      'Upload a PDF file to inspect its total page count.',
      'Choose either Extract Page Range or Split All Pages into ZIP.',
      'Process the document and download your extracted PDF or ZIP bundle.',
    ],
    faqs: [
      {
        question: 'What page range syntax can I use?',
        answer: 'Enter single pages and ranges separated by commas, for example: 1-3, 5, 8-10.',
      },
    ],
  },
  {
    slug: 'image-to-pdf',
    title: 'Image to PDF',
    shortDescription: 'Convert JPG and PNG photos into an A4, Letter, or auto-sized PDF document.',
    longDescription:
      'Turn receipts, scans, or design mockups into a clean multi-page PDF. Reorder images, pick A4, US Letter, or Fit-to-Image sizing, and adjust page orientation and margins.',
    categoryId: 'pdf-tools',
    iconName: 'FileUp',
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'photos to pdf'],
    howToSteps: [
      'Upload one or more JPG or PNG images.',
      'Arrange image order and pick page size, orientation, and margin.',
      'Click Create PDF and download your generated document.',
    ],
    faqs: [
      {
        question: 'Which image formats are supported?',
        answer: 'JPG, JPEG, and PNG images are supported natively for embedding into PDF pages.',
      },
    ],
  },

  // Calculators
  {
    slug: 'age-calculator',
    title: 'Age Calculator',
    shortDescription: 'Calculate exact age in years, months, days, total hours, and next birthday.',
    longDescription:
      'Find your exact chronological age between your birth date and any target date, including total months, weeks, days, hours lived, birth weekday, and countdown to your next birthday.',
    categoryId: 'calculators',
    iconName: 'Calendar',
    isPopular: true,
    keywords: ['age calculator', 'date of birth calculator', 'birthday countdown', 'exact age'],
    howToSteps: [
      'Select your Date of Birth.',
      'Optionally change the Target Date (defaults to today).',
      'View your exact age breakdown and upcoming birthday countdown.',
    ],
    faqs: [
      {
        question: 'Does the age calculator account for leap years?',
        answer: 'Yes. Calendar month lengths and leap years (February 29) are calculated accurately.',
      },
    ],
  },
  {
    slug: 'percentage-calculator',
    title: 'Percentage Calculator',
    shortDescription: 'Solve percentage of a number, percentage change, and increase/decrease math.',
    longDescription:
      'Four essential percentage calculators in one workspace: find X% of Y, determine what percentage X is of Y, compute percentage change between two values, or apply percentage markups/markdowns.',
    categoryId: 'calculators',
    iconName: 'Percent',
    keywords: ['percentage calculator', 'percent change', 'percentage difference'],
    howToSteps: [
      'Select the calculation mode you need.',
      'Enter the two numbers in the input fields.',
      'Read the live result and formula breakdown, or copy the answer.',
    ],
    faqs: [
      {
        question: 'Can I calculate negative percentage change?',
        answer: 'Yes. Decreases display as negative percentage changes with clear labels.',
      },
    ],
  },
  {
    slug: 'bmi-calculator',
    title: 'BMI Calculator',
    shortDescription: 'Compute Body Mass Index in metric or imperial units with healthy weight ranges.',
    longDescription:
      'Calculate your Body Mass Index (BMI) using either metric (cm, kg) or US imperial (ft, in, lbs) measurements, and see where your value sits on the standard WHO weight classification scale.',
    categoryId: 'calculators',
    iconName: 'Activity',
    keywords: ['bmi calculator', 'body mass index', 'healthy weight calculator'],
    howToSteps: [
      'Switch between Metric (cm/kg) and Imperial (ft/in/lbs).',
      'Enter your height and weight.',
      'Review your BMI score, classification, and suggested healthy weight range.',
    ],
    faqs: [
      {
        question: 'Is BMI a medical diagnosis?',
        answer: 'No. BMI is a general screening indicator and does not measure body fat directly or account for muscle mass.',
      },
    ],
  },
  {
    slug: 'discount-calculator',
    title: 'Discount Calculator',
    shortDescription: 'Calculate sale price, total savings, stacked coupon discounts, and sales tax.',
    longDescription:
      'Quickly determine final checkout totals by entering an item’s original price, primary discount percentage, optional extra promo code percentage, and local sales tax rate.',
    categoryId: 'calculators',
    iconName: 'Tag',
    isRecent: true,
    keywords: ['discount calculator', 'sale price', 'coupon savings', 'tax calculator'],
    howToSteps: [
      'Enter the original product price.',
      'Set the discount percentage and optional extra coupon or tax percentage.',
      'Review exact dollar savings and final payable price.',
    ],
    faqs: [
      {
        question: 'How are stacked discounts applied?',
        answer: 'The extra coupon discount is applied sequentially to the already discounted price, matching standard retail checkout logic.',
      },
    ],
  },

  // Developer Tools
  {
    slug: 'json-formatter',
    title: 'JSON Formatter',
    shortDescription: 'Validate, pretty-print, minify, and sort JSON objects with syntax error details.',
    longDescription:
      'Paste raw or minified JSON to validate syntax, format with 2-space, 4-space, or tab indentation, sort object keys alphabetically, or minify for production payloads.',
    categoryId: 'developer-tools',
    iconName: 'Braces',
    isPopular: true,
    keywords: ['json formatter', 'json validator', 'json beautifier', 'json minifier'],
    howToSteps: [
      'Paste your JSON string or load the sample object.',
      'Choose Format, Minify, or Sort Keys.',
      'Copy the formatted JSON or download it as a .json file.',
    ],
    faqs: [
      {
        question: 'Does it show where a JSON syntax error occurred?',
        answer: 'Yes. Invalid JSON displays a clear error message indicating the syntax issue and position.',
      },
    ],
  },
  {
    slug: 'base64-encoder-decoder',
    title: 'Base64 Encoder/Decoder',
    shortDescription: 'Encode UTF-8 text or files to Base64 and decode Base64 strings safely.',
    longDescription:
      'Convert plain text (including Unicode/emoji) or uploaded files into standard or URL-safe Base64 strings, and decode Base64 payloads back into readable text.',
    categoryId: 'developer-tools',
    iconName: 'Binary',
    keywords: ['base64 encode', 'base64 decode', 'file to base64', 'data uri'],
    howToSteps: [
      'Switch between Encode and Decode modes.',
      'Paste text or upload a file to generate a Base64 / Data URI string.',
      'Copy the result to your clipboard or download it.',
    ],
    faqs: [
      {
        question: 'Does this support Unicode and emoji characters?',
        answer: 'Yes. TextEncoder and TextDecoder handle full UTF-8 multi-byte characters cleanly.',
      },
    ],
  },
  {
    slug: 'html-formatter',
    title: 'HTML Formatter',
    shortDescription: 'Beautify messy HTML markup with clean indentation or minify HTML for speed.',
    longDescription:
      'Clean up unreadable HTML snippets or production templates by applying consistent nested indentation, or strip comments and whitespace to minify HTML.',
    categoryId: 'developer-tools',
    iconName: 'FileCode2',
    isRecent: true,
    keywords: ['html formatter', 'html beautifier', 'html minifier', 'pretty print html'],
    howToSteps: [
      'Paste your HTML code into the input editor.',
      'Select indentation size (2 or 4 spaces) and click Format HTML or Minify HTML.',
      'Copy or download the formatted .html file.',
    ],
    faqs: [
      {
        question: 'Does the formatter handle self-closing HTML tags?',
        answer: 'Yes. Void elements such as img, br, hr, meta, and input do not increment indentation depth.',
      },
    ],
  },
  {
    slug: 'url-encoder-decoder',
    title: 'URL Encoder/Decoder',
    shortDescription: 'Encode or decode URL components and inspect query string parameters.',
    longDescription:
      'Safely encode query values with encodeURIComponent or full URLs with encodeURI, decode percent-encoded strings, and automatically parse URL query parameters into a readable table.',
    categoryId: 'developer-tools',
    iconName: 'Link2',
    keywords: ['url encode', 'url decode', 'percent encoding', 'query string parser'],
    howToSteps: [
      'Paste a URL or text string into the input box.',
      'Click Encode Component, Encode Full URL, or Decode.',
      'Inspect parsed query parameters below and copy the output.',
    ],
    faqs: [
      {
        question: 'What is the difference between Component and Full URL encoding?',
        answer: 'Component encoding (encodeURIComponent) encodes characters like ?, &, =, and / for query values, while Full URL encoding (encodeURI) preserves URL structure characters.',
      },
    ],
  },

  // Other Tools
  {
    slug: 'qr-code-generator',
    title: 'QR Code Generator',
    shortDescription: 'Create customizable high-resolution QR codes for URLs, WiFi, and text.',
    longDescription:
      'Generate crisp QR codes for website links, WiFi networks, emails, or plain text. Customize colors, size, and error correction levels, then download as PNG or vector SVG.',
    categoryId: 'other-tools',
    iconName: 'QrCode',
    isPopular: true,
    keywords: ['qr code generator', 'wifi qr code', 'qr svg', 'free qr maker'],
    howToSteps: [
      'Choose a content type (URL/Text, WiFi, Email) and enter your details.',
      'Customize QR colors, pixel size, and error correction level.',
      'Download your QR code as a crisp PNG or scalable SVG file.',
    ],
    faqs: [
      {
        question: 'Do the generated QR codes expire?',
        answer: 'No. They encode your content directly and work forever without tracking redirects or expiration.',
      },
    ],
  },
  {
    slug: 'password-generator',
    title: 'Password Generator',
    shortDescription: 'Generate cryptographically strong passwords with entropy and strength ratings.',
    longDescription:
      'Create unpredictable passwords using your browser’s cryptographic random number generator. Customize length, character sets, exclude ambiguous characters, and generate multiple passwords at once.',
    categoryId: 'other-tools',
    iconName: 'KeyRound',
    isPopular: true,
    keywords: ['password generator', 'strong password', 'random password', 'secure key'],
    howToSteps: [
      'Set your desired password length and character types.',
      'Click Generate Password or Bulk Generate 5 options.',
      'Copy your chosen password cleanly to your clipboard.',
    ],
    faqs: [
      {
        question: 'How random are these passwords?',
        answer: 'They use window.crypto.getRandomValues(), a cryptographically secure pseudorandom generator built into modern browsers.',
      },
    ],
  },
  {
    slug: 'random-number-generator',
    title: 'Random Number Generator',
    shortDescription: 'Pick cryptographically fair random numbers with range, count, and unique options.',
    longDescription:
      'Generate one or hundreds of random integers within any minimum and maximum range. Enable unique mode for raffles and draws, sort results, and export as CSV.',
    categoryId: 'other-tools',
    iconName: 'Dices',
    keywords: ['random number generator', 'rng', 'raffle picker', 'dice roll'],
    howToSteps: [
      'Set the Minimum and Maximum bounds and quantity to generate.',
      'Optionally enforce Unique Numbers Only or choose a sort order.',
      'Click Generate Numbers and copy or export the list.',
    ],
    faqs: [
      {
        question: 'Are both minimum and maximum numbers inclusive?',
        answer: 'Yes. Both the minimum and maximum values can appear in the generated output.',
      },
    ],
  },
  {
    slug: 'unit-converter',
    title: 'Unit Converter',
    shortDescription: 'Convert length, weight, temperature, area, volume, speed, time, and data sizes.',
    longDescription:
      'Perform instant, accurate unit conversions across 8 measurement categories with bidirectional inputs, unit swapping, and a live reference comparison table for all units.',
    categoryId: 'other-tools',
    iconName: 'ArrowLeftRight',
    isRecent: true,
    keywords: ['unit converter', 'metric converter', 'kg to lbs', 'celsius to fahrenheit'],
    howToSteps: [
      'Select a measurement category such as Length, Weight, or Temperature.',
      'Enter a value and choose From and To units.',
      'See the converted value immediately alongside all equivalent units below.',
    ],
    faqs: [
      {
        question: 'How precise are the conversions?',
        answer: 'Calculations use standard international SI definitions with clean decimal precision.',
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_LIST.find((t) => t.slug === slug);
}

export function getCategoryById(id: string): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

export function getToolsByCategory(categoryId: CategoryId): ToolDefinition[] {
  return TOOLS_LIST.filter((t) => t.categoryId === categoryId);
}
