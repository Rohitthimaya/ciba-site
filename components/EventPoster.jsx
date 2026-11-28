export default function EventPoster({ svg }) {
  return <div className="flyer" dangerouslySetInnerHTML={{ __html: svg }} />;
}
