import React from 'react';
import SVG from 'react-inlinesvg';

interface CustomDatePickerProps {
  value: string;
  disabled: boolean;
  changed: boolean;
  className?: string;
  onClick: () => void;
}

class CustomDatePicker extends React.Component<CustomDatePickerProps> {
  private wrapperRef: HTMLDivElement | null = null;

  private focused = false;

  constructor(props: CustomDatePickerProps) {
    super(props);
    this.handleClickOutside = this.handleClickOutside.bind(this);
  }

  // no need to state here, as the component already retrigger the re-render
  onClick() {
    this.focused = true;
    this.props.onClick();
  }

  componentDidMount() {
    document.addEventListener('mousedown', this.handleClickOutside, false);
  }

  componentWillUnmount() {
    document.removeEventListener('mousedown', this.handleClickOutside, false);
  }

  handleClickOutside(event: Event): void {
    event.stopPropagation();
    if (this.wrapperRef && !this.wrapperRef.contains(event.target as Node)) {
      this.focused = false;
    }
  }

  render() {
    let classList = ['date-picker-div'];
    classList.push(
      this.props.disabled ? 'date-picker-disabled' : 'date-picker-enabled'
    );
    if (this.props.changed) {
      classList.push('date-picker-changed');
    }
    if (this.focused) {
      classList.push('date-picker-focused');
    } else {
      classList = classList.filter(x => x !== 'date-picker-focused');
    }

    return (
      <div
        className={classList.join(' ') + ' ' + this.props.className}
        onClick={this.onClick.bind(this)}
        ref={e => (this.wrapperRef = e)}
      >
        <div className="date-picker-date cm-div-ver-center">
          {this.props.value}
        </div>
        {this.props.disabled === false && (
          <div className="date-picker-btn cm-div-ver-center">
            <SVG
              src="/assets/svgs/android-calendar.svg"
              className="icon ion-android-calendar"
            ></SVG>
          </div>
        )}
      </div>
    );
  }
}

export default CustomDatePicker;
