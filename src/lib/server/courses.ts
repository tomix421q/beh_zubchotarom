import { error } from '@sveltejs/kit';
import { prisma } from './db';

// The id is the tie-break, so the order of routes stays the same between loads
export function listCourses() {
	return prisma.course.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
}

// The id comes from the address, so anything that is not a whole number is a missing page
export async function findCourseById(idParam: string) {
	const id = Number(idParam);
	const course = Number.isInteger(id) ? await prisma.course.findUnique({ where: { id } }) : null;

	if (!course) error(404, 'Trasa sa nenašla.');

	return course;
}
