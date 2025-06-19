import { StyleSheet,Text, View,Button } from "react-native";




export default function Index() {

  return (
    <View style ={styles.container}>
      <Text>Desenvolvedor: Joaquim Eduardo Felix Martins. </Text>
      <Text>Numero para contato: (14)99137-2425. </Text>
      <Text>Versão: 1.0.0 </Text>
      <Text>Observação: As informações contidas nessa aba não podem ser alteradas, Porque estão na raiz do código. </Text>
    </View>
  );
}
const styles = StyleSheet.create({
    container: {
      height: 40,
      margin: 18,
      fontSize:19,
      top:60,
    },
  });