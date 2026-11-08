import { NavigationContainer } from '@react-navigation/native';
import App from '../App';

// expo-router 58 kendi react-navigation kopyasını kullanıyor; App.js ise
// @react-navigation/bottom-tabs kullandığı için kendi NavigationContainer'ına ihtiyaç duyar.
export default function Page() {
  return (
    <NavigationContainer>
      <App />
    </NavigationContainer>
  );
}
