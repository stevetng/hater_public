import React, { useState, useEffect, useRef } from "react";
import "../styles/MessageBubble.css";

const theListOfMessages = [
  "The difference between who you are and who you want to be is what you do, so do something, useless fuck",
  "Your body can stand almost anything. It's your mind you have to convince, you weak-willed bitch",
  "Your family's love isn't unconditional. Earn it, you ungrateful bastard",
  "Stop treating your home like a hotel, you freeloading piece of shit",
  "Your family's respect is earned, not given. Right now, you're earning jack shit",
  "Take responsibility for your part in the relationship, you blame-shifting bastard",
  "Your partner needs your best, not your excuses, so step up or step out",
  "Are you inspiring your friends or dragging them down? Right now, you're dead weight",
  "Be the friend who holds others accountable, not the one who lets them off the hook",
  "Friendship is a two-way street. Contribute more, you selfish prick",
  "Your job isn't just a paycheck, it's a fucking responsibility. Act like it",
  "Stop complaining about your job and do something to improve it, you whiny bitch",
  "Your career won't advance itself, so get off your ass and make it happen",
  "Be irreplaceable or be replaced, you expendable fuck",
  "Your mediocrity is holding you back. Strive for excellence or get left behind",
  "Your passion project deserves more than just your spare time, you half-assed fuck",
  "Are you really passionate, or just pretending? Stop lying to yourself, poser",
  "Stop dreaming. Start doing, you lazy piece of shit",
  "You haven't done enough until your passion project succeeds, so work harder, loser",
  "Excuses kill dreams. Effort fuels them. So fuel up or shut up",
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
