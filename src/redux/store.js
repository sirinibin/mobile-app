import { createStore, combineReducers, applyMiddleware } from 'redux';
import weatherReducer from './reducers/weatherReducer';
import newsReducer from './reducers/newsReducer';
import favoritesReducer from './reducers/favoritesReducer';

const rootReducer = combineReducers({
  weather: weatherReducer,
  news: newsReducer,
  favorites: favoritesReducer
});

const store = createStore(rootReducer);

export default store;
