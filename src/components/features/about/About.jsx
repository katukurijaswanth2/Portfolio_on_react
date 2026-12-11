import "./About.css";
import AboutMe from "../../../assets/AboutMe.webp";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export const About = () => {
  return (
    <section id="about_section" className="about_main">
      {/* LEFT: full-height image */}
      <div className="about_image">
        <img src={AboutMe} alt="Jaswanth Katukuri" loading="lazy" />
      </div>

      {/* RIGHT: content */}
      <div className="about_content">
        <div className="about_content_inner">
          <p className="about_eyebrow">About me</p>

          <h1 className="about_hello">Hello, I'm Jaswanth</h1>

          <hr className="about_rule about_rule--short" />

          <p className="about_role">Full-Stack Java Developer</p>

          <div className="about_text">
            <p className="about_para about_para--first">
              I am a Full-Stack Java Developer with a strong foundation in
              Java, Spring Boot, React.js, and SQL, focused on building
              scalable, user-centric web applications. I hold an MCA from
              Vaagdevi College of Engineering (2023–2025) and a B.Sc. (MPCS)
              with an 8.0 GPA. What sets me apart is nearly five years of
              continuous professional experience, during which I earned four
              promotions in just 1.5 years while self-funding my education and
              completing a professional Full Stack Java program.
            </p>

            <p className="about_para">
              I take full ownership of my work, consistently meet deadlines,
              and adapt quickly to new technologies and challenges. I am
              seeking a long-term opportunity where I can contribute from day
              one, grow with the team, and deliver reliable, high-quality
              solutions that drive real business value.
            </p>
          </div>

          <hr className="about_rule about_rule--short" />

        <a className="about_link" href="/about">
  Read more About-Me
  <span className="about_link_icon" aria-hidden="true">
    <FontAwesomeIcon icon={faArrowRight} />
  </span>
</a>
        </div>
      </div>
    </section>
  );
};

export default About;