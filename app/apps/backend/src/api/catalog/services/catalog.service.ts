import { Injectable, NotFoundException } from '@nestjs/common';
import { courses } from '../courses.hu.js';
import { CourseSlug } from '../types/course.types.js';

@Injectable()
export class CatalogService {
  list() {
    return Object.values(CourseSlug).map((slug) => this.summary(slug));
  }

  summary(slug: CourseSlug) {
    if (!Object.hasOwn(courses, slug)) throw new NotFoundException();
    const { title, price, description, level, chapters } = courses[slug];
    return { slug, title, price, description, level, chapters };
  }

  lesson(slug: CourseSlug) {
    this.summary(slug);
    return courses[slug].lesson;
  }
}
