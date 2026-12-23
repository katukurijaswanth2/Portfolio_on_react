import React, { Fragment, useEffect, useRef, useState } from "react";
import "./AboutMe.css";
import ContactForm from "../../components/Contactform/Contactform";
import EditorialNav from "../../components/common/buttons/EditorialNav";
import PHOTO_SRC from "../../assets/AboutMe.webp";

const about = [
  "I want to build software as a Full Stack Java Developer, and I’ve worked hard to get to this door.",
  "With an MCA background and online Full Stack Java training, I’m preparing to contribute across the whole application, from what users see to the logic and data behind it. I took on this training alongside my studies and teaching job, because I wanted to be ready before the opportunity arrived.",
  "My path has proved that I follow through. I built tuition classes to 21 students, earned a free MCA seat and became a Computer Science teacher after clearing a subject test and a demo class. Teaching trained me to break down problems, explain technical ideas clearly and stay patient until they make sense.",
  "I’m at the start of my development career, and I’m ready to learn your codebase, take feedback and take ownership of my work. Give me the chance to join your team as a Full Stack Java Developer, and I’ll work to earn your trust with every task.",
];

// Number every word across all paragraphs so they appear in order
let wordCount = 0;
const aboutWords = about.map((p) =>
  p.split(" ").map((word) => ({ word, index: wordCount++ }))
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
  "Final Year: Graduated as a B.Sc. topper from Kakatiya University, reflecting three years of academic consistency, determination, independent learning, leadership, and a passion for innovation."
],
  },
  {
    title: "Post-Graduation: MCA, Vaagdevi College of Engineering",
  points: [
  "First Year: Demonstrated strong academic performance and mastered core computer science concepts, including Data Structures, Algorithms, Object-Oriented Programming, Database Management, and Operating Systems.",
  "First Year: Strengthened programming expertise through independent coding practice, logical problem-solving, and hands-on implementation of Java applications.",
  "Second Year: Applied software engineering principles to develop full-stack applications using Java, Spring Boot, React.js, REST APIs, and MySQL, focusing on scalability, security, and maintainable code.",
  "Final Year: Demonstrated engineering maturity through project development, system design, software testing, independent learning, technical communication, and the ability to transform real-world problems into practical software solutions."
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
        <h1 className="ab-name">
          <span className="ab-first">Jaswanth</span>
          <span className="ab-last">KATUKURI</span>
        </h1>

        <div className="ab-grid">
          <section>
            <div className="ab-heading-wrap">
              <h2 className="ab-heading">ABOUT ME</h2>
              <span className="ab-underline" aria-hidden="true" />
            </div>
            <p className="ab-role">
           Full Stack Java Developer | Building Scalable & Business-Driven Applications | Java | Spring Boot | React.js | REST APIs | MCA
            </p>
            {aboutWords.map((words, n) => (
              <p key={n}>
                {words.map(({ word, index }) => (
                  <Fragment key={index}>
                    <span className="ab-word" style={{ "--i": index }}>
                      {word}
                    </span>{" "}
                  </Fragment>
                ))}
              </p>
            ))}
          </section>

          <img className="ab-photo" src={PHOTO_SRC} alt="Jaswanth Katukuri" />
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