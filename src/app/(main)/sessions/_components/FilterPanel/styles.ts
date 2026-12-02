import { css, cx } from '@/styled-system/css';
import { panelSectionSurface } from '@/styles/sectionSurface';

export const filterPanel = cx(
  panelSectionSurface,
  css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
);

export const filterPanel_row = css({
  display: 'grid',
  gridTemplateColumns: {
    base: 'repeat(2, minmax(0, 1fr))',
    lg: 'repeat(3, minmax(0, 1fr))',
  },
  gap: '4',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
});

export const filterPanel_fieldSystem = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  w: 'full',
  minW: '0',
  gridColumn: { base: '1 / -1', lg: 'auto' },
});

export const filterPanel_fieldRole = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  w: 'full',
  minW: '0',
});

export const filterPanel_fieldStatus = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  w: 'full',
  minW: '0',
});

export const filterPanel_label = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'text.secondary',
});
