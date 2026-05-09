import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export default function AddTab() {
  const [navigated, setNavigated] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!navigated) {
        setNavigated(true);
        router.replace("/transaction/new");
      }
    }, [navigated])
  );

  return null;
}
