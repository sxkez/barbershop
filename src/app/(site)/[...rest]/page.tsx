import { notFound } from "next/navigation";

/** Unknown addresses show the German 404 page with menu and footer instead of the framework default. */
export default function UnknownPage() {
  notFound();
}
