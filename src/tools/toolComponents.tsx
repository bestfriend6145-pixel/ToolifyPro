import React from 'react';
import { AgeCalculatorTool } from './calculators/AgeCalculatorTool';
import { BmiCalculatorTool } from './calculators/BmiCalculatorTool';
import { DiscountCalculatorTool } from './calculators/DiscountCalculatorTool';
import { PercentageCalculatorTool } from './calculators/PercentageCalculatorTool';
import { Base64Tool } from './developer/Base64Tool';
import { HtmlFormatterTool } from './developer/HtmlFormatterTool';
import { JsonFormatterTool } from './developer/JsonFormatterTool';
import { UrlEncoderTool } from './developer/UrlEncoderTool';
import { ImageCompressorTool } from './image/ImageCompressorTool';
import { ImageResizerTool } from './image/ImageResizerTool';
import { JpgToPngTool } from './image/JpgToPngTool';
import { PngToJpgTool } from './image/PngToJpgTool';
import { PasswordGeneratorTool } from './other/PasswordGeneratorTool';
import { QrCodeGeneratorTool } from './other/QrCodeGeneratorTool';
import { RandomNumberGeneratorTool } from './other/RandomNumberGeneratorTool';
import { UnitConverterTool } from './other/UnitConverterTool';
import { ImageToPdfTool } from './pdf/ImageToPdfTool';
import { MergePdfTool } from './pdf/MergePdfTool';
import { SplitPdfTool } from './pdf/SplitPdfTool';
import { CaseConverterTool } from './text/CaseConverterTool';
import { CharacterCounterTool } from './text/CharacterCounterTool';
import { RemoveExtraSpacesTool } from './text/RemoveExtraSpacesTool';
import { WordCounterTool } from './text/WordCounterTool';

export const TOOL_COMPONENT_MAP: Record<string, React.ComponentType> = {
  'word-counter': WordCounterTool,
  'character-counter': CharacterCounterTool,
  'case-converter': CaseConverterTool,
  'remove-extra-spaces': RemoveExtraSpacesTool,
  'image-compressor': ImageCompressorTool,
  'image-resizer': ImageResizerTool,
  'jpg-to-png': JpgToPngTool,
  'png-to-jpg': PngToJpgTool,
  'merge-pdf': MergePdfTool,
  'split-pdf': SplitPdfTool,
  'image-to-pdf': ImageToPdfTool,
  'age-calculator': AgeCalculatorTool,
  'percentage-calculator': PercentageCalculatorTool,
  'bmi-calculator': BmiCalculatorTool,
  'discount-calculator': DiscountCalculatorTool,
  'json-formatter': JsonFormatterTool,
  'base64-encoder-decoder': Base64Tool,
  'html-formatter': HtmlFormatterTool,
  'url-encoder-decoder': UrlEncoderTool,
  'qr-code-generator': QrCodeGeneratorTool,
  'password-generator': PasswordGeneratorTool,
  'random-number-generator': RandomNumberGeneratorTool,
  'unit-converter': UnitConverterTool,
};
