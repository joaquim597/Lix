import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';


const TextInputComponent = ({ additionalInputs, handleAdditionalInputChange }) => {
  return (
    <View style={styles.additionalInputsContainer}>
      {additionalInputs.map((input, index) => (
        <TextInput
          key={index}
          style={styles.additionalInput}
          value={input}
          onChangeText={text => handleAdditionalInputChange(text, index)}
          placeholder={``}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  additionalInputsContainer: {
    marginTop: 200,
    flexDirection: 'column',
    position: 'absolute',
    marginBottom: 0, 
    paddingTop:15,
    paddingBottom:17,
  },
  additionalInput: {
    flex: 1,
  
    marginBottom: 17,
    height: 50,
    borderWidth: 1,
    paddingHorizontal: 50,
    marginHorizontal: 110,
    left: 120,
    bottom: 110 ,
    
  },
});

export default TextInputComponent;
