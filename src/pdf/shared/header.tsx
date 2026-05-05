import { Text, View } from "@react-pdf/renderer";
import { styles } from "./styles";
import type { BarangaySettings } from "@/lib/db-types";

export function Header({ settings }: { settings: BarangaySettings }) {
  return (
    <View style={styles.header}>
      <Text style={styles.republic}>Republic of the Philippines</Text>
      {settings.province && <Text style={styles.province}>Province of {settings.province}</Text>}
      {settings.city && <Text style={styles.city}>{settings.city}</Text>}
      <Text style={styles.brgy}>{settings.name.toUpperCase()}</Text>
      <Text style={styles.brgyOffice}>OFFICE OF THE PUNONG BARANGAY</Text>
      <View style={styles.divider} />
    </View>
  );
}
