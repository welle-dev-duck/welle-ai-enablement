import { IsIn, type ValidationOptions } from 'class-validator';

import { imageContentTypes } from '../types/image-file.types.js';

export function IsImageContentType(options?: ValidationOptions) {
  return IsIn(imageContentTypes, options);
}
