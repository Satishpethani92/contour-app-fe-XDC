import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

import { Filter } from '../../../components/common/Filter';

const ITEM_1 = { value: 'item_one', label: 'item one' };
const ITEM_2 = { value: 'item_two', label: 'item two' };
const ITEM_3 = { value: 'item_three', label: 'item three' };
const ITEMS = [ITEM_1, ITEM_2, ITEM_3];

describe('Filter', () => {
  it('should be rendered correctly when all options are selected', () => {
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[]}
        onSelect={jest.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Category' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Category' }));
    expect(screen.getByLabelText('item one')).toBeChecked();
    expect(screen.getByLabelText('item two')).toBeChecked();
    expect(screen.getByLabelText('item three')).toBeChecked();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });

  it('should be rendered correctly when 1 option is selected', () => {
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1]}
        onSelect={jest.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'item one' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'item one' }));
    expect(screen.getByLabelText('item one')).toBeChecked();
    expect(screen.getByLabelText('item two')).not.toBeChecked();
    expect(screen.getByLabelText('item three')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled();
  });

  it('should be rendered correctly when some options are selected but not all of them are selected', () => {
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1, ITEM_2]}
        onSelect={jest.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'item one +1' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'item one +1' }));
    expect(screen.getByLabelText('item one')).toBeChecked();
    expect(screen.getByLabelText('item two')).toBeChecked();
    expect(screen.getByLabelText('item three')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled();
  });

  it('should be able to check options when less than n-1 options are selected', () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'item one' }));
    fireEvent.click(screen.getByLabelText('item two'));
    expect(selectFn).toHaveBeenCalledWith([ITEM_1, ITEM_2]);
  });

  it('should be able to check options when n-1 options are selected', () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1, ITEM_2]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'item one +1' }));
    fireEvent.click(screen.getByLabelText('item three'));
    expect(selectFn).toHaveBeenCalledWith([]);
  });

  it('should be able to uncheck options from all options', async () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Category' }));
    fireEvent.click(screen.getByLabelText('item one'));
    expect(selectFn).toHaveBeenCalledWith([ITEM_2, ITEM_3]);
  });

  it('should be able to uncheck options from some options', async () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1, ITEM_2]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'item one +1' }));
    fireEvent.click(screen.getByLabelText('item one'));
    expect(selectFn).toHaveBeenCalledWith([ITEM_2]);
  });

  it('should not be able to uncheck all options', async () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'item one' }));
    fireEvent.click(screen.getByLabelText('item one'));
    expect(selectFn).not.toBeCalled();
  });

  it('should be able to check all options when reset button is clicked', async () => {
    const selectFn = jest.fn();
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[ITEM_1]}
        onSelect={selectFn}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'item one' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(selectFn).toHaveBeenCalledWith([]);
  });

  it("should not open dropdown when it's disabled", async () => {
    render(
      <Filter
        title="Category"
        items={ITEMS}
        selectedItems={[]}
        onSelect={jest.fn()}
        disabled
      />
    );

    expect(screen.getByRole('button', { name: 'Category' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Category' }));
    expect(
      screen.queryByRole('button', { name: 'Reset' })
    ).not.toBeInTheDocument();
  });

  it('should close dropdown when user clicks outside', async () => {
    render(
      <div>
        <Filter
          title="Category"
          items={ITEMS}
          selectedItems={[]}
          onSelect={jest.fn()}
        />
        <button>outside</button>
      </div>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Category' }));
    expect(screen.queryByRole('button', { name: 'Reset' })).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('button', { name: 'outside' }));
    expect(
      screen.queryByRole('button', { name: 'Reset' })
    ).not.toBeInTheDocument();
  });
});
