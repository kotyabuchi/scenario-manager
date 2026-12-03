import { Button } from './button';

import { button } from '@/styled-system/recipes';

import type { Meta, StoryObj } from '@storybook/react';

const { size: sizes, variant: variants, status: statuses } = button.variantMap;

const meta = {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: statuses,
      defaultValue: 'primary',
    },
    variant: {
      control: 'select',
      options: variants,
      defaultValue: 'solid',
    },
    size: {
      control: 'select',
      options: sizes,
      defaultValue: 'md',
    },
    loading: {
      control: 'boolean',
    },
    loadingText: {
      control: 'text',
    },
    disabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    status: 'primary',
    variant: 'solid',
    size: 'md',
    loading: false,
    loadingText: 'Loading...',
    disabled: false,
  },
  render: (args) => <Button {...args}>{args.children ?? 'Button'}</Button>,
};

export const PrimaryOutline: Story = {
  args: { variant: 'outline', status: 'primary' },
  render: (args) => <Button {...args}>Primary Outline</Button>,
};

export const SecondaryOutline: Story = {
  args: { variant: 'outline', status: 'secondary' },
  render: (args) => <Button {...args}>Secondary Outline</Button>,
};

export const Text: Story = {
  args: { variant: 'text', status: 'secondary', size: 'sm' },
  render: (args) => <Button {...args}>日時を追加</Button>,
};

export const AllVariants: Story = {
  render: () => (
    <table>
      <thead>
        <tr>
          <th scope="col">Variant / Status</th>
          {sizes.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {variants.flatMap((variant) =>
          statuses.map((status) => (
            <tr key={`${variant}-${status}`}>
              <th scope="row">
                {variant} / {status}
              </th>
              {sizes.map((size) => (
                <td key={size}>
                  <Button size={size} variant={variant} status={status}>
                    Button
                  </Button>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  ),
};

export const Expanded: Story = {
  args: { variant: 'subtle', status: 'secondary', 'aria-expanded': true },
  render: (args) => <Button {...args}>絞り込み</Button>,
};
