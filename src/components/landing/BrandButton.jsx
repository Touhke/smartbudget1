import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SPRING_QUICK } from './motionPresets';

const BASE =
  'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-heading transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

const VARIANTS = {
  primary: 'bg-brand text-graphite hover:bg-brand-soft',
  ghost: 'border border-paper-line text-ink hover:border-graphite/25 hover:bg-paper-soft',
  ghostDark: 'border border-white/20 text-ondark hover:border-brand/60 hover:text-brand',
};

const SIZES = {
  sm: 'px-4 py-2.5 text-[11px] uppercase tracking-[0.14em]',
  md: 'px-6 py-3.5 text-sm font-medium',
  lg: 'px-8 py-4 text-sm font-medium',
};

export default function BrandButton({
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  block = false,
  icon: Icon,
  className = '',
  children,
  ...rest
}) {
  const reduce = useReducedMotion();
  const classes = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${block ? 'w-full' : ''} ${className}`;

  const content = (
    <>
      <span className="relative z-10">{children}</span>
      {Icon && <Icon className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );

  const motionProps = {
    whileHover: reduce ? {} : { y: -2 },
    whileTap: reduce ? {} : { scale: 0.97, y: 0 },
    transition: SPRING_QUICK,
  };

  if (to) {
    return (
      <motion.div {...motionProps} className={block ? 'block' : 'inline-flex'}>
        <Link to={to} onClick={onClick} className={classes} {...rest}>
          {content}
        </Link>
      </motion.div>
    );
  }

  if (href) {
    return (
      <motion.a href={href} {...motionProps} className={classes} {...rest}>
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} onClick={onClick} {...motionProps} className={classes} {...rest}>
      {content}
    </motion.button>
  );
}