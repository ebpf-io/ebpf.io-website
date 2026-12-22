import clsx from 'clsx';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';

import TalkModal from './talk-modal';
import { EVENT_TIME_ZONE, formatTime, photos, typeLabels } from './utils';

// The visitor's time zone is only known in the browser, so it is read after
// hydration to keep the server-rendered HTML identical to the first client render.
const useLocalTimeZone = () => {
  const [timeZone, setTimeZone] = useState(null);

  useEffect(() => {
    const { timeZone: visitorTimeZone } = Intl.DateTimeFormat().resolvedOptions();
    const sample = '2027-01-27T17:00:00Z';
    if (
      visitorTimeZone &&
      formatTime(sample, visitorTimeZone, true) !== formatTime(sample, EVENT_TIME_ZONE, true)
    ) {
      setTimeZone(visitorTimeZone);
    }
  }, []);

  return timeZone;
};

const Agenda = ({ title, description, items }) => {
  const [currentTalk, setCurrentTalk] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const localTimeZone = useLocalTimeZone();

  const openTalk = (talk) => {
    setCurrentTalk(talk);
    setIsOpen(true);
  };

  const closeModal = (e) => {
    e?.stopPropagation();
    setIsOpen(false);
  };

  return (
    <section className="mt-32 lg:mt-20" id="agenda">
      <div className="container">
        <h2 className="heading-9xl text-center font-bold leading-none">{title}</h2>
        <p className="mx-auto mt-5 max-w-[760px] text-center text-xl leading-normal md:mt-3 md:text-lg">
          {description}
        </p>
        <p className="mt-3 text-center text-base leading-normal text-gray-40">
          All times are Pacific time (PST).
          {localTimeZone && ' Times in your time zone are shown in grey.'}
        </p>

        <ol className="mx-auto mt-14 max-w-[1008px] md:mt-10">
          {items
            .filter(({ isHidden }) => !isHidden)
            .map((item) => {
              const { startsAt, endsAt, duration, type, title: itemTitle, speakers } = item;
              const isTalk = Boolean(speakers?.length);
              // A keynote slot without a speaker yet is shown as a placeholder
              const isPlaceholder = type === 'keynote' && !isTalk;

              return (
                <li
                  className={clsx(
                    'grid grid-cols-[160px_1fr] gap-x-8 border-t border-gray-90 last:border-b md:grid-cols-[120px_1fr] md:gap-x-5 sm:grid-cols-1',
                    isTalk || isPlaceholder ? 'py-8 md:py-6' : 'py-5'
                  )}
                  key={startsAt}
                >
                  <div className="flex flex-col sm:mb-3 sm:flex-row sm:items-baseline sm:gap-x-3">
                    <time className="text-xl font-bold leading-tight" dateTime={startsAt}>
                      {formatTime(startsAt, EVENT_TIME_ZONE)}–{formatTime(endsAt, EVENT_TIME_ZONE)}
                    </time>
                    {localTimeZone && (
                      <time className="mt-1 text-sm leading-tight text-gray-50 sm:mt-0">
                        {formatTime(startsAt, localTimeZone)}–
                        {formatTime(endsAt, localTimeZone, true)}
                      </time>
                    )}
                  </div>
                  {/* eslint-disable-next-line no-nested-ternary */}
                  {isTalk ? (
                    <div className="flex flex-col items-start">
                      <span className="flex items-center gap-x-2 text-sm font-semibold uppercase leading-none tracking-wider">
                        <span
                          className={clsx(
                            'h-2 w-2 rounded-full',
                            type === 'lightning' ? 'bg-primary-yellow' : 'bg-primary-orange'
                          )}
                        />
                        {typeLabels[type]}
                        <span className="font-normal normal-case tracking-normal text-gray-50">
                          · {duration} min
                        </span>
                      </span>
                      <button
                        className="mt-3 text-left text-2xl font-bold leading-snug transition-colors duration-200 hover:text-primary-orange md:text-xl"
                        type="button"
                        onClick={() => openTalk(item)}
                      >
                        {itemTitle}
                      </button>
                      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                        {speakers.map(({ name, tagline, photo }) => (
                          <li className="flex items-center gap-x-3" key={name}>
                            <img
                              className="h-14 w-14 shrink-0 rounded-full bg-gray-94 object-cover"
                              src={photos[photo]}
                              alt={name}
                              width={56}
                              height={56}
                              loading="lazy"
                            />
                            <div className="flex flex-col">
                              <span className="text-lg font-semibold leading-tight">{name}</span>
                              <span className="mt-0.5 text-base leading-snug text-gray-40">
                                {tagline}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <button
                        className="mt-4 text-base font-semibold leading-none text-black underline decoration-primary-orange decoration-2 underline-offset-4 transition-colors duration-200 hover:text-primary-orange"
                        type="button"
                        onClick={() => openTalk(item)}
                      >
                        Read abstract
                      </button>
                    </div>
                  ) : isPlaceholder ? (
                    <div className="flex flex-col items-start">
                      <span className="flex items-center gap-x-2 text-sm font-semibold uppercase leading-none tracking-wider">
                        <span className="h-2 w-2 rounded-full bg-primary-orange" />
                        {typeLabels[type]}
                        <span className="font-normal normal-case tracking-normal text-gray-50">
                          · {duration} min
                        </span>
                      </span>
                      <span className="mt-3 text-2xl font-bold leading-snug text-gray-50 md:text-xl">
                        To be announced
                      </span>
                      <div className="mt-4 flex items-center gap-x-3">
                        <span
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-gray-80 text-xl font-bold text-gray-70"
                          aria-hidden
                        >
                          ?
                        </span>
                        <span className="text-lg font-semibold leading-tight text-gray-50">
                          Speaker to be announced
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span className="text-xl font-semibold leading-tight text-gray-40">
                        {itemTitle}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
        </ol>
      </div>
      <TalkModal
        isOpen={isOpen}
        closeModal={closeModal}
        localTimeZone={localTimeZone}
        {...currentTalk}
      />
    </section>
  );
};

Agenda.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      startsAt: PropTypes.string.isRequired,
      endsAt: PropTypes.string.isRequired,
      duration: PropTypes.number.isRequired,
      type: PropTypes.oneOf(['welcome', 'keynote', 'session', 'lightning', 'break', 'closing'])
        .isRequired,
      title: PropTypes.string.isRequired,
      isHidden: PropTypes.bool,
      speakers: PropTypes.arrayOf(
        PropTypes.shape({
          name: PropTypes.string.isRequired,
          tagline: PropTypes.string,
          photo: PropTypes.string,
        })
      ),
      description: PropTypes.arrayOf(PropTypes.string),
    })
  ).isRequired,
};

Agenda.defaultProps = {
  description: null,
};

export default Agenda;
