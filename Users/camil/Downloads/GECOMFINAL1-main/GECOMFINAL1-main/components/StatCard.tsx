import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface StatCardProps {
  title: string;
  value: string | number;
  backgroundColor?: string;
}

export default function StatCard({ title, value, backgroundColor = '#ecfdf5' }: StatCardProps) {
  return (
    <View style={[styles.card, { backgroundColor }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  title: {
    fontSize: 14,
    color: '#374151',
  },
  value: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#047857',
  },
});
