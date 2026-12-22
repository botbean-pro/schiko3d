import { radii } from "~/config/theme";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import { PrintedText } from "~/components/PrintedText/PrintedText";
import { Squircle } from "~/components/Squircle/Squircle";
import { Wave } from "~/components/Shapes/Shapes";
import { aboutContent, type AboutContent } from "./about.content";
import "./AboutPage.css";

/** The About page. All of its text lives in about.content.ts. */
export function AboutPage({ content = aboutContent }: { content?: AboutContent }) {
  const isEmpty = !content.intro && !content.image && content.sections.length === 0;

  return (
    <article className="about">
      <header className="about__hero">
        <PrintedText as="h1" className="about__title" text={content.title} wobble={0.6} drop />
        {content.intro && <p className="about__intro">{content.intro}</p>}
        <Wave className="about__wave" height={64} wavelength={700} phase={0.8} />
      </header>

      <div className="about__body">
        {isEmpty && (
          <Squircle className="about__empty" radius={radii.xl}>
            <p>{content.emptyNote}</p>
          </Squircle>
        )}

        {content.image && (
          <MediaFrame className="about__image" src={content.image} alt={content.imageAlt ?? ""} radius={radii.xl} fit="cover" />
        )}

        {content.sections.map((section) => (
          <section key={section.heading} className="about__section">
            <div className="about__text">
              <h2 className="about__heading">{section.heading}</h2>
              {section.body.split(/\n\s*\n/).map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            {section.image && (
              <MediaFrame
                className="about__section-image"
                src={section.image}
                alt={section.imageAlt ?? ""}
                radius={radii.lg}
                fit="cover"
              />
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
