import '@kitware/vtk.js/Rendering/Profiles/All';
import vtkImageData from '@kitware/vtk.js/Common/DataModel/ImageData';
import vtkDataArray from '@kitware/vtk.js/Common/Core/DataArray';

/**
 * Convert a parsed VolumeData object into a vtkImageData instance.
 */
export function createVtkImageData(volume) {
  if (!volume || !volume.data) return null;

  const imageData = vtkImageData.newInstance();
  imageData.setDimensions(volume.dimensions);
  imageData.setSpacing(volume.spacing);
  imageData.setOrigin(volume.origin || [0, 0, 0]);

  const dataArray = vtkDataArray.newInstance({
    name: 'Scalars',
    values: volume.data,
    numberOfComponents: 1,
  });

  imageData.getPointData().setScalars(dataArray);
  imageData.modified();
  return imageData;
}
