import { Text, View } from "@react-pdf/renderer";
import { styles } from "./styles";
import type { BarangaySettings } from "@/lib/db-types";

export function Signatories({ settings }: { settings: BarangaySettings }) {
  return (
    <View style={styles.signatures}>
      <View style={styles.signBlock}>
        <View style={styles.signLine}>
          <Text style={styles.signName}>
            {(settings.secretary_name ?? "BARANGAY SECRETARY").toUpperCase()}
          </Text>
          <Text style={styles.signRole}>Barangay Secretary</Text>
        </View>
      </View>
      <View style={styles.signBlock}>
        <View style={styles.signLine}>
          <Text style={styles.signName}>
            {(settings.punong_barangay_name ?? "PUNONG BARANGAY").toUpperCase()}
          </Text>
          <Text style={styles.signRole}>Punong Barangay</Text>
        </View>
      </View>
    </View>
  );
}
