# Mobile App Performance Optimization Guide

This document outlines the performance optimizations implemented in the Housemate mobile app.

## Implemented Optimizations

### 1. FlashList for Efficient List Rendering

**What**: Replaced `FlatList` with `@shopify/flash-list` for all list views.

**Why**: FlashList provides significantly better performance for large lists by:
- Using a recycling mechanism similar to RecyclerView (Android) and UICollectionView (iOS)
- Reducing memory footprint
- Improving scroll performance

**Where Applied**:
- `RoommateSearchScreen.tsx` - Match results list
- `ListingSearchScreen.tsx` - Listing results list
- `SuggestedMatchesScreen.tsx` - Suggested matches list
- `ConversationsScreen.tsx` - Conversations list

**Usage**:
```typescript
import { FlashList } from '@shopify/flash-list';

<FlashList
  data={items}
  renderItem={renderItem}
  estimatedItemSize={200} // Important: provide estimated item height
  keyExtractor={(item) => item.id}
/>
```

### 2. FastImage for Image Caching

**What**: Replaced `Image` component with `react-native-fast-image` for all remote images.

**Why**: FastImage provides:
- Aggressive caching (memory and disk)
- Priority-based loading
- Better performance on both iOS and Android
- Preloading capabilities

**Where Applied**:
- `MatchCard.tsx` - Profile photos
- `ListingCard.tsx` - Listing photos
- All screens displaying user or listing images

**Usage**:
```typescript
import FastImage from 'react-native-fast-image';

<FastImage
  source={{ 
    uri: imageUrl,
    priority: FastImage.priority.normal,
  }}
  style={styles.image}
  resizeMode={FastImage.resizeMode.cover}
/>
```

### 3. React.memo for Component Memoization

**What**: Wrapped expensive components with `React.memo` to prevent unnecessary re-renders.

**Why**: Prevents re-rendering when props haven't changed, reducing CPU usage and improving scroll performance.

**Where Applied**:
- `MatchCard.tsx` - Memoized with custom comparison function
- `ListingCard.tsx` - Memoized with custom comparison function

**Usage**:
```typescript
const MyComponent = memo(({ data }) => {
  // Component logic
}, (prevProps, nextProps) => {
  // Custom comparison - return true if props are equal
  return prevProps.data.id === nextProps.data.id;
});
```

### 4. useMemo for Expensive Computations

**What**: Used `useMemo` hook to memoize computed values within components.

**Why**: Prevents recalculating values on every render, especially useful for:
- String formatting
- Array transformations
- Complex calculations

**Where Applied**:
- `MatchCard.tsx` - Lifestyle traits, display name, budget text
- `ListingCard.tsx` - Total rent, amenities display, distance text

**Usage**:
```typescript
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]); // Only recompute when data changes
```

### 5. useCallback for Function Memoization

**What**: Used `useCallback` hook to memoize callback functions.

**Why**: Prevents creating new function instances on every render, which is important for:
- Passing callbacks to memoized child components
- Event handlers in lists

**Usage**:
```typescript
const handlePress = useCallback(() => {
  navigation.navigate('Detail', { id });
}, [id, navigation]);
```

## Performance Best Practices

### List Rendering

1. **Always provide `estimatedItemSize` to FlashList**
   ```typescript
   <FlashList estimatedItemSize={200} />
   ```

2. **Use stable key extractors**
   ```typescript
   keyExtractor={(item) => item.id} // Use unique, stable IDs
   ```

3. **Avoid inline functions in renderItem**
   ```typescript
   // Bad
   renderItem={({ item }) => <Card onPress={() => navigate(item.id)} />}
   
   // Good
   const handlePress = useCallback((id) => navigate(id), []);
   renderItem={({ item }) => <Card onPress={() => handlePress(item.id)} />}
   ```

### Image Optimization

1. **Use appropriate image priorities**
   ```typescript
   // For above-the-fold images
   priority: FastImage.priority.high
   
   // For below-the-fold images
   priority: FastImage.priority.normal
   ```

2. **Preload critical images**
   ```typescript
   FastImage.preload([
     { uri: 'https://example.com/image1.jpg' },
     { uri: 'https://example.com/image2.jpg' },
   ]);
   ```

3. **Clear cache when needed**
   ```typescript
   FastImage.clearMemoryCache();
   FastImage.clearDiskCache();
   ```

### Component Optimization

1. **Memoize expensive components**
   - Use `React.memo` for components that render frequently
   - Provide custom comparison functions when needed

2. **Avoid anonymous objects in props**
   ```typescript
   // Bad
   <Component style={{ margin: 10 }} />
   
   // Good
   const style = useMemo(() => ({ margin: 10 }), []);
   <Component style={style} />
   ```

3. **Use lazy loading for screens**
   ```typescript
   const DetailScreen = lazy(() => import('./screens/DetailScreen'));
   ```

### State Management

1. **Avoid unnecessary state updates**
   - Use `useCallback` for event handlers
   - Use `useMemo` for derived state

2. **Batch state updates when possible**
   ```typescript
   // React automatically batches these
   setName(newName);
   setAge(newAge);
   ```

3. **Use local state when possible**
   - Don't lift state unnecessarily
   - Keep state close to where it's used

## Monitoring Performance

### React DevTools Profiler

1. Enable profiling in development:
   ```typescript
   import { enableScreens } from 'react-native-screens';
   enableScreens();
   ```

2. Use the Profiler to identify slow components:
   - Look for components with long render times
   - Identify unnecessary re-renders
   - Check for expensive computations

### Flipper

1. Install Flipper for advanced debugging
2. Use the Performance plugin to monitor:
   - Frame rate (target: 60 FPS)
   - Memory usage
   - Network requests

### Metro Bundler

1. Analyze bundle size:
   ```bash
   npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android-release.bundle --sourcemap-output android-release.map
   ```

2. Use source map explorer:
   ```bash
   npx source-map-explorer android-release.bundle android-release.map
   ```

## Common Performance Issues

### Issue: Slow List Scrolling

**Symptoms**: Janky scrolling, dropped frames

**Solutions**:
1. Use FlashList instead of FlatList
2. Memoize list items with React.memo
3. Reduce item complexity
4. Use FastImage for images
5. Avoid inline styles and functions

### Issue: Slow Screen Transitions

**Symptoms**: Delay when navigating between screens

**Solutions**:
1. Use lazy loading for screens
2. Preload data before navigation
3. Use skeleton screens for loading states
4. Optimize initial render

### Issue: High Memory Usage

**Symptoms**: App crashes, slow performance

**Solutions**:
1. Clear image cache periodically
2. Limit list item count (use pagination)
3. Remove event listeners on unmount
4. Avoid memory leaks in useEffect

### Issue: Slow Initial Load

**Symptoms**: Long time to first render

**Solutions**:
1. Code splitting
2. Lazy load non-critical components
3. Optimize bundle size
4. Use splash screen effectively

## Testing Performance

### Manual Testing

1. Test on low-end devices
2. Test with slow network (3G)
3. Test with large datasets
4. Monitor frame rate during scrolling

### Automated Testing

1. Use Detox for E2E performance testing
2. Measure time to interactive (TTI)
3. Monitor bundle size in CI/CD
4. Set performance budgets

## Future Optimizations

### Planned Improvements

1. **Implement virtualization for long lists**
   - Use windowing for very long lists
   - Implement infinite scroll with pagination

2. **Add service worker for offline support**
   - Cache API responses
   - Implement background sync

3. **Optimize bundle size**
   - Remove unused dependencies
   - Use dynamic imports
   - Enable Hermes engine

4. **Implement code splitting**
   - Split by route
   - Split by feature
   - Lazy load heavy dependencies

5. **Add performance monitoring**
   - Integrate Firebase Performance
   - Track custom metrics
   - Set up alerts for regressions

## Resources

- [FlashList Documentation](https://shopify.github.io/flash-list/)
- [FastImage Documentation](https://github.com/DylanVann/react-native-fast-image)
- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [React Native Performance](https://reactnative.dev/docs/performance)
