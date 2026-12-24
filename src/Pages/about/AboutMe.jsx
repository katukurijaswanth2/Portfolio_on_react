import React, { Fragment, useEffect, useRef, useState } from "react";
import "./AboutMe.css";
import ContactForm from "../../components/Contactform/Contactform";
import EditorialNav from "../../components/common/buttons/EditorialNav";
import PHOTO_SRC from "../../assets/AboutMe.webp";

const about = [
  "Building software that solves real problems is what I do best. I’m a Full Stack Java Developer with an MCA, and I graduated as a B.Sc. topper from Kakatiya University.",
  "I build with Java, Spring Boot, REST APIs and MySQL on the backend, and React.js on the frontend, using Next.js for server-side rendering when pages need to load fast and be found by search engines.",
  "Before writing code, I work through the low-level design: clear classes, sensible responsibilities, SOLID principles and design patterns where they help. The aim is code your team can read, test and extend.",
  "I studied, trained and taught at the same time. As a Computer Science teacher I learned to explain hard ideas simply, and I built tuition classes to 21 students. Hire me, and I’ll bring that same ownership to your codebase from day one.",
];

const skills = [
  ["Backend", "Java, Spring Boot, REST APIs, MySQL"],
  ["Frontend", "React.js, Next.js (server-side rendering)"],
  ["Design", "Low-level design, OOP, SOLID, design patterns"],
  ["Foundations", "Data structures and algorithms, DBMS, operating systems"],
];

// Number every word across all paragraphs so they appear in order
let wordCount = 0;
const aboutWords = about.map((p) =>
  p.split(" ").map((word) => ({ word, index: wordCount++ }))
);

const renderParagraph = (words, key) => (
  <p key={key}>
    {words.map(({ word, index }) => (
      <Fragment key={index}>
        <span className="ab-word" style={{ "--i": index }}>
          {word}
        </span>{" "}
      </Fragment>
    ))}
  </p>
);

const timeline = [
  {
    title: "Professional Training: Full Stack Java Development",
    points: [
      "Enrolled in  Full Stack Java Development certification course.",
      "Pursued it alongside MCA studies and teaching.",
    ],
  },
  {
    title: "Graduation: Degree Studies",
    points: [
      "First Year: Secured top academic performance in B.Sc., demonstrating strong subject knowledge, discipline, analytical thinking, and a commitment to academic excellence.",
      "Second Year: Developed an e-commerce web application inspired by Flipkart and showcased it at the college Science Day exhibition, winning a prize for project presentation and innovation.",
      "Second Year: Earned high marks in the Mathematics Day presentation, demonstrating logical reasoning, problem-solving abilities, and confidence in communicating complex concepts.",
      "Final Year: Graduated as a B.Sc. topper from Kakatiya University, reflecting three years of academic consistency, determination, independent learning, leadership, and a passion for innovation.",
    ],
  },
  {
    title: "Post-Graduation: MCA, Vaagdevi College of Engineering",
    points: [
      "First Year: Demonstrated strong academic performance and mastered core computer science concepts, including Data Structures, Algorithms, Object-Oriented Programming, Database Management, and Operating Systems.",
      "First Year: Strengthened programming expertise through independent coding practice, logical problem-solving, and hands-on implementation of Java applications.",
      "Second Year: Applied software engineering principles to develop full-stack applications using Java, Spring Boot, React.js, REST APIs, and MySQL, focusing on scalability, security, and maintainable code.",
      "Final Year: Demonstrated engineering maturity through project development, system design, software testing, independent learning, technical communication, and the ability to transform real-world problems into practical software solutions.",
    ],
  },
];

export default function AboutMe() {
  // Play the TIMELINE animation only when it scrolls into view
  const timelineRef = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    });
    observer.observe(timelineRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <EditorialNav />

      <main className="ab-root">
        <div className="ab-mag">
          <header className="ab-masthead">
            <h1>ABOUT ME</h1>
            <p>Java, Spring Boot, React and Next.js</p>
          </header>

          <div className="ab-spread">
            <div className="ab-frame">
              <img src={PHOTO_SRC} alt="Jaswanth Katukuri" />
            </div>

            <div className="ab-content">
              <h2 className="ab-name-wrap">
                <span className="ab-name">Jaswanth</span>
                <span className="ab-name">Katukuri</span>
              </h2>
              <p className="ab-deck">Full Stack Java Developer</p>

              <div className="ab-bio">
                {aboutWords.map((words, n) =>
                  renderParagraph(words, n)
                )}
              </div>

              <dl className="ab-skills">
                {skills.map(([group, list]) => (
                  <div key={group}>
                    <dt>{group}</dt>
                    <dd>{list}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <section
          className={seen ? "ab-timeline ab-seen" : "ab-timeline"}
          ref={timelineRef}
        >
          <div className="ab-heading-wrap">
            <h2 className="ab-heading">TIMELINE</h2>
            <span className="ab-underline" aria-hidden="true" />
          </div>
          <div className="ab-rows">
            {timeline.map(({ title, points }) => (
              <div className="ab-row" key={title} tabIndex={0}>
                <div className="ab-row-head">
                  <h3>{title}</h3>
                  <span className="ab-plus" aria-hidden="true">+</span>
                </div>
                <div className="ab-row-body">
                  <ul>
                    {points.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ContactForm />
    </>
  );
}