import React, { useState, useEffect, useRef } from "react";
import "../styles/MessageBubble.css";

const theListOfMessages = [
    "You spend more time watching yc youtube videos than building your startup - find the time to build.",
    "Your startup dreams are worth shit if you're sitting on your ass scrolling Twitter instead of coding.",
    "Every time you watch another How I Built a $1M Company video, some other hustler is actually building their product while you play pretend founder.",
    "You think Paul Graham's gonna descend from heaven and hand you Series A funding while you're binge-watching startup podcasts? F*ck no.",
    "Oh, you're projecting that V3? More like projecting your insecurities while avoiding the hard work of actually getting on the wall, you crash pad princess.",
    "Watching Alex Honnold documentaries while sitting on your couch doesn't make you a climber, it makes you a fucking spectator.",
    "Oh, you don't have time to practice? Funny how you have 2 hours to binge Netflix but can't find 15 fucking minutes to pick up those juggling balls.",
    "Oh, you're planning your study schedule for the 47th time? Your color-coded Excel sheet isn't gonna raise your score by a single f*cking point.",
    "Your future doctor Instagram bio is a joke if you can't even commit to 6 hours of focused study time, you healthcare hobbyist."
];

export function MessageBlob({ text }: { text: string }): JSX.Element {
  return (
    <section className="page-title">
      <p className="header letters">{text}</p>
    </section>
  );
}

export function RotatingMessageBlock(): JSX.Element {
  return (
    <div className="message-list-container">
      <div className="messages-wrapper">
        {theListOfMessages.map((message, index) => (
          <div key={index} className="message-bubble">
            {message}
          </div>
        ))}
        {theListOfMessages.map((message, index) => (
          <div key={index} className="message-bubble">
            {message}
          </div>
        ))}
      </div>
    </div>
  );
}
