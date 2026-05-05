import { Document, Page, Text, View } from "@react-pdf/renderer";
import { styles } from "../shared/styles";
import { Header } from "../shared/header";
import { Signatories } from "../shared/signatories";
import { formatDate } from "@/lib/utils";
import type { BarangaySettings, CertificateRequest, Constituent } from "@/lib/db-types";

type Props = {
  settings: BarangaySettings;
  request: CertificateRequest;
  constituent: Constituent;
};

export function ResidencyDocument({ settings, request, constituent }: Props) {
  const fullName = [
    constituent.first_name,
    constituent.middle_name,
    constituent.last_name,
    constituent.suffix,
  ]
    .filter(Boolean)
    .join(" ");

  const issuedDate = formatDate(request.issued_at ?? request.requested_at);
  const placeAddress = [settings.address, settings.city].filter(Boolean).join(", ");
  const sinceClause = constituent.date_of_residency
    ? `since ${formatDate(constituent.date_of_residency)}`
    : "for several years";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header settings={settings} />
        <Text style={styles.controlNo}>Control No.: {request.control_no}</Text>
        <Text style={styles.title}>CERTIFICATE OF RESIDENCY</Text>
        <View style={styles.body}>
          <Text style={styles.paragraph}>TO WHOM IT MAY CONCERN:</Text>
          <Text style={styles.paragraph}>
            This is to certify that <Text style={styles.bold}>{fullName.toUpperCase()}</Text> is a
            bona fide resident of {settings.name}
            {placeAddress ? ", " + placeAddress : ""}, {sinceClause}.
          </Text>
          <Text style={styles.paragraph}>
            This certification is being issued upon his/her request for{" "}
            <Text style={styles.bold}>
              {(request.purpose ?? "whatever legal purpose it may serve").toUpperCase()}
            </Text>
            .
          </Text>
          <Text style={styles.paragraph}>
            Issued this {issuedDate} at {settings.name}
            {placeAddress ? ", " + placeAddress : ""}.
          </Text>
        </View>
        <Signatories settings={settings} />
        <Text style={styles.meta}>O.R. / Fee: PHP {Number(request.fee_amount).toFixed(2)}</Text>
      </Page>
    </Document>
  );
}
