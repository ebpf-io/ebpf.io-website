import PropTypes from 'prop-types';
import React from 'react';
import ReactModal from 'react-modal';

import CalendarIcon from 'icons/calendar.inline.svg';
import CloseIcon from 'icons/close.inline.svg';

import { EVENT_TIME_ZONE, formatTime, photos, typeLabels } from '../utils';

const customStyles = {
  overlay: {
    backgroundColor: 'rgba(25, 25, 40, 0.6)',
    zIndex: '30',
  },
};

const TalkModal = ({
  isOpen,
  closeModal,
  localTimeZone,
  type,
  title,
  speakers,
  description,
  startsAt,
  endsAt,
  duration,
}) => (
  <ReactModal
    style={customStyles}
    isOpen={isOpen}
    contentLabel={title}
    ariaHideApp={false}
    bodyOpenClassName="overflow-hidden touch-none"
    className="scrollbar-hidden relative left-1/2 top-1/2 z-50 max-h-[90%] w-[95%] max-w-[800px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-gray-90 bg-white p-8 outline-none md:py-5 sm:px-5"
    closeTimeoutMS={200}
    shouldCloseOnOverlayClick
    onRequestClose={closeModal}
  >
    <button
      className="absolute right-5 top-4"
      type="button"
      aria-label="Close"
      onClick={closeModal}
    >
      <CloseIcon className="h-4 w-4" />
    </button>
    {title && (
      <div className="flex flex-col">
        <span className="text-sm font-semibold uppercase leading-none tracking-wider">
          {typeLabels[type]}
          <span className="font-normal normal-case tracking-normal text-gray-50">
            {' '}
            · {duration} min
          </span>
        </span>
        <h2 className="mt-3 pr-6 text-4xl font-bold leading-tight lg:text-3xl md:text-2xl">
          {title}
        </h2>
        {speakers?.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            {speakers.map(({ name, tagline, photo }) => (
              <li className="flex items-center gap-x-4" key={name}>
                <img
                  className="h-20 w-20 shrink-0 rounded-full bg-gray-94 object-cover"
                  src={photos[photo]}
                  alt={name}
                  width={80}
                  height={80}
                />
                <div className="flex flex-col">
                  <span className="text-xl font-semibold leading-tight">{name}</span>
                  <span className="mt-1 text-base leading-snug text-gray-40">{tagline}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-x-2 font-semibold">
          <CalendarIcon className="mr-1 h-5 w-5 text-primary-orange" />
          <span>January 27, 2027,</span>
          <time dateTime={startsAt}>
            {formatTime(startsAt, EVENT_TIME_ZONE)}–{formatTime(endsAt, EVENT_TIME_ZONE)} UK time
          </time>
          {localTimeZone && (
            <span className="font-normal text-gray-50">
              ({formatTime(startsAt, localTimeZone)}–{formatTime(endsAt, localTimeZone, true)})
            </span>
          )}
        </div>
        {description?.map((paragraph, index) => (
          <p className="mt-4 text-lg leading-normal md:text-base" key={index}>
            {paragraph}
          </p>
        ))}
      </div>
    )}
  </ReactModal>
);

TalkModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  closeModal: PropTypes.func.isRequired,
  localTimeZone: PropTypes.string,
  type: PropTypes.string,
  title: PropTypes.string,
  speakers: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      tagline: PropTypes.string,
      photo: PropTypes.string,
    })
  ),
  description: PropTypes.arrayOf(PropTypes.string),
  startsAt: PropTypes.string,
  endsAt: PropTypes.string,
  duration: PropTypes.number,
};

TalkModal.defaultProps = {
  localTimeZone: null,
  type: null,
  title: null,
  speakers: null,
  description: null,
  startsAt: null,
  endsAt: null,
  duration: null,
};

export default TalkModal;
