import React from 'react';
import { Trans } from 'react-i18next';
import {
  FieldText,
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import FieldStatic from 'src/appv2/components/Form/FieldStatic';

import { InputRestrictions, ShipmentTime } from 'src/types';
import { Sections, ShipmentDetails } from '../../form';
import { useFormOptions, useFormValidation, useFormValue } from '../../hooks';
import useFormUI from '../../hooks/useFormUI';
import { useAppI18nContext } from '../../i18n';
import { formVersionSelector } from '../../redux';
import { useSelector } from 'react-redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

type SectionShipmentDetailsProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

const SectionShipmentDetails = (props: SectionShipmentDetailsProps) => {
  const t = useAppI18nContext();
  const partialShipmentOptions = useFormOptions(['partialShipmentOptions']);
  const transhipmentOptions = useFormOptions(['transhipmentOptions']);
  const { formValue, formValueDefault, setFormValue } = useFormValue();
  const { emptyValidation, requiredValidation } = useFormValidation();
  const { hideNestedDefault } = useFormUI();

  const isShowLastShipmentDate =
    formValue[ShipmentDetails.shipment] ===
    ShipmentTime.LATEST_DATE_OF_SHIPMENT;

  const isShowShipmentPeriod =
    formValue[ShipmentDetails.shipment] === ShipmentTime.SHIPMENT_PERIOD;

  const isShowDefaultLastShipmentDate =
    !hideNestedDefault &&
    !isShowLastShipmentDate &&
    formValueDefault?.[ShipmentDetails.shipment] ===
      ShipmentTime.LATEST_DATE_OF_SHIPMENT;

  const isShowDefaultShipmentPeriod =
    !hideNestedDefault &&
    !isShowShipmentPeriod &&
    formValueDefault?.[ShipmentDetails.shipment] ===
      ShipmentTime.SHIPMENT_PERIOD;

  const formVersion = useSelector(formVersionSelector);
  const isExtendedSwiftShipmentDetailSupported = isVersionCompatible(
    Feature.fieldPropsChangesV9,
    formVersion
  );

  return (
    <FormPanel
      title={t('section', { context: Sections.shipmentDetails })}
      {...props}
    >
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={ShipmentDetails.partialShipment}
            fieldProps={{
              options: partialShipmentOptions.options,
              placeholder: t('common.placeholder.pleaseSelect')
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="204px"
              bottom="83%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.partialShipment')}
                fontWeight={fontWeights.semiBold}
                number="43P"
              />
            </TagContainer>
          )}
        </div>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={ShipmentDetails.transShipment}
            fieldProps={{
              options: transhipmentOptions.options,
              placeholder: t('common.placeholder.pleaseSelect')
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="192px"
              bottom="83%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.transShipment')}
                fontWeight={fontWeights.semiBold}
                number="43T"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={ShipmentDetails.shipment}
          fieldProps={{
            validation: requiredValidation,
            onChange: () => {
              setFormValue({
                [ShipmentDetails.lastShipmentDate]: '',
                [ShipmentDetails.shipmentPeriod]: ''
              });
            }
          }}
        />
        <>
          {isShowLastShipmentDate && (
            <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
              <FormField name={ShipmentDetails.lastShipmentDate} />
              {props.isSwiftToggle && (
                <TagContainer
                  left="190px"
                  bottom="84%"
                  style={{ width: 'fit-content' }}
                >
                  <Tags
                    text={t('common.LcForm.label.latestDateOfShipment')}
                    fontWeight={fontWeights.semiBold}
                    number="44C"
                  />
                </TagContainer>
              )}
            </div>
          )}
          {isShowDefaultLastShipmentDate && (
            <FieldStatic
              label={t('field', { context: ShipmentDetails.lastShipmentDate })}
              valueDefault={
                formValueDefault?.[ShipmentDetails.lastShipmentDate]
              }
              tracked={true}
            />
          )}
        </>
      </FormPanelContent>
      {isShowShipmentPeriod && (
        <FormPanelContent>
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={ShipmentDetails.shipmentPeriod}
              fieldProps={{ validation: emptyValidation }}
            />
            {props.isSwiftToggle && (
              <TagContainer
                left="142px"
                bottom="84%"
                style={{ width: 'fit-content' }}
              >
                <Tags
                  text={t('common.LcForm.label.shipmentPeriod')}
                  fontWeight={fontWeights.semiBold}
                  number="44D"
                />
              </TagContainer>
            )}
          </div>
        </FormPanelContent>
      )}

      {isShowDefaultShipmentPeriod && (
        <FormPanelContent>
          <FieldStatic
            label={t('field', { context: ShipmentDetails.shipmentPeriod })}
            valueDefault={formValueDefault?.[ShipmentDetails.shipmentPeriod]}
            tracked={true}
          />
        </FormPanelContent>
      )}
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', { context: 'periodOfPresentation' })}
            contentProps={{ direction: 'row', align: 'center' }}
          >
            <Trans
              t={t}
              i18nKey="periodOfPresentation"
              components={{
                period: (
                  <FormField
                    margin={{ horizontal: 'small' }}
                    name={ShipmentDetails.periodPresentation}
                    width="80px"
                  />
                ),
                type: (
                  <FormField
                    margin={{ horizontal: 'small' }}
                    name={ShipmentDetails.typeOfPresentation}
                  />
                )
              }}
            />
          </FieldText>
          {props.isSwiftToggle && (
            <TagContainer
              left="250px"
              bottom="84%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.periodForPresentationInDays')}
                fontWeight={fontWeights.semiBold}
                number="48"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={ShipmentDetails.goods}
            fieldProps={{ validation: requiredValidation }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="278px"
              bottom="87%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.DescriptionOfGoods/Services')}
                fontWeight={fontWeights.semiBold}
                number="45A"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      {isExtendedSwiftShipmentDetailSupported ? (
        <>
          <FormPanelContent>
            <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
              <FormField
                name={ShipmentDetails.placeOfTakingInCharge}
                fieldProps={{ maxLength: InputRestrictions.length140 }}
              />
              {props.isSwiftToggle && (
                <TagContainer
                  left="412px"
                  bottom="83%"
                  style={{ width: 'fit-content' }}
                >
                  <Tags
                    text={t('common.LcForm.label.placeOfTakingCharge')}
                    fontWeight={fontWeights.semiBold}
                    number="44A"
                  />
                </TagContainer>
              )}
            </div>
          </FormPanelContent>
          <FormPanelContent>
            <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
              <FormField
                name={ShipmentDetails.portLoading}
                fieldProps={{ maxLength: InputRestrictions.length140 }}
              />
              {props.isSwiftToggle && (
                <TagContainer
                  left="332px"
                  bottom="83%"
                  style={{ width: 'fit-content' }}
                >
                  <Tags
                    text={t(
                      'common.LcForm.label.portOfLoading/AirportOfDeparture'
                    )}
                    fontWeight={fontWeights.semiBold}
                    number="44E"
                  />
                </TagContainer>
              )}
            </div>
          </FormPanelContent>
          <FormPanelContent>
            <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
              <FormField
                name={ShipmentDetails.portDischarge}
                fieldProps={{ maxLength: InputRestrictions.length140 }}
              />
              {props.isSwiftToggle && (
                <TagContainer
                  left="358px"
                  bottom="83%"
                  style={{ width: 'fit-content' }}
                >
                  <Tags
                    text={t(
                      'common.LcForm.label.portOfDischarge/AirportOfDeparture'
                    )}
                    fontWeight={fontWeights.semiBold}
                    number="44F"
                  />
                </TagContainer>
              )}
            </div>
          </FormPanelContent>
          <FormPanelContent>
            <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
              <FormField
                name={ShipmentDetails.placeOfFinalDestination}
                fieldProps={{ maxLength: InputRestrictions.length140 }}
              />
              {props.isSwiftToggle && (
                <TagContainer
                  left="480px"
                  bottom="83%"
                  style={{ width: 'fit-content' }}
                >
                  <Tags
                    text={t(
                      'common.LcForm.label.placeOfFinalDestination/ForTransportationToPlaceOfDelivery'
                    )}
                    fontWeight={fontWeights.semiBold}
                    number="44B"
                  />
                </TagContainer>
              )}
            </div>
          </FormPanelContent>
        </>
      ) : (
        <>
          <FormPanelContent>
            <FormField name={ShipmentDetails.placeOfTakingInCharge} />
            <></>
          </FormPanelContent>
          <FormPanelContent>
            <FormField name={ShipmentDetails.portLoading} />
            <></>
          </FormPanelContent>
          <FormPanelContent>
            <FormField name={ShipmentDetails.portDischarge} />
            <></>
          </FormPanelContent>
          <FormPanelContent>
            <FormField name={ShipmentDetails.placeOfFinalDestination} />
            <></>
          </FormPanelContent>
        </>
      )}
    </FormPanel>
  );
};

export default SectionShipmentDetails;
