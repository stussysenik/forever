export const postsQuery = `*[_type == "post" && defined(slug.current)]|order(publishedAt desc){
	_id,
	title,
	slug,
	publishedAt,
	excerpt,
	tags,
	image,
	"words": count(string::split(pt::text(body), " "))
}`;

export const postBySlugQuery = `*[_type == "post" && slug.current == $slug][0]{
	_id,
	title,
	slug,
	publishedAt,
	excerpt,
	tags,
	image,
	body
}`;
