import Cropper from "cropperjs";
import 'cropperjs/dist/cropper.css';

const uploadInput = document.getElementById('uploadInput') as HTMLInputElement;
const originalImage = document.getElementById('originalImage') as HTMLImageElement;
const cropButton = document.getElementById('cropButton') as HTMLButtonElement;
const croppedImage = document.getElementById('croppedImage') as HTMLImageElement;
const downloadButton = document.getElementById('downloadButton') as HTMLButtonElement;

const originalImageContainer = document.getElementById('originalImageContainer') as HTMLDivElement;
const croppedImageContainer = document.getElementById('croppedImageContainer') as HTMLDivElement;

let cropperInstance: InstanceType<typeof Cropper> | null = null;



function resetCroppedImage() {
    croppedImageContainer.classList.add('hidden');
    croppedImage.style.display = 'none';
    croppedImage.src = '';
    downloadButton.disabled = true;
}

function handleImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;

    const files = input.files;

    if (!files || files.length === 0) {
        console.log('Файл не выбран');
        return;
    }

    const file = files[0];

    if (file.size > 300*1024) {
        console.log(`Файл превышает размер 300 Кб. Размер файла: ${(file.size / 1024).toFixed(2)} Кб`);
        alert(`Файл слишком большой! Максимальный размер - 300 Кб`);
        input.value = '';
        return;
    }

    console.log('Файл прошел проверку размера');


    const reader = new FileReader();

    reader.onload = function(e: ProgressEvent<FileReader>) {

        const imageUrl = e.target?.result as string;
        console.log('Файл прочитан, получен Data URL');

        const tempImage = new Image();

        tempImage.onload = function() {
            console.log(`Изображение корректно, размеры: ${tempImage.width}x${tempImage.height}`);

            originalImage.src = imageUrl;

            originalImageContainer.classList.remove('hidden');
            originalImage.style.display = 'block';

            cropButton.disabled = false;

            resetCroppedImage();

            if (cropperInstance) {
                cropperInstance.destroy();
                cropperInstance = null;
            }

            cropperInstance = new Cropper(originalImage, {
                aspectRatio: NaN,      // свободное соотношение сторон
                viewMode: 1,           // область обрезки не выходит за границы
                dragMode: 'crop',      // перетаскиванием создаем область
                autoCropArea: 0.8,     // автоматическая область на 80%
                background: false,     // без фона
                responsive: true,      // адаптация под размер окна
            });
        };

        tempImage.onerror = function() {
            console.error('Не удалось загрузить изображение');
            alert('Выбранный файл не является корректным изображением');
            input.value = '';
        };

        tempImage.src = imageUrl;

    };

    reader.onerror = function() {
        console.error('Ошибка при чтении файла');
        alert('Не удалось прочитать файл');
        input.value = '';
    };

    reader.readAsDataURL(file);

}

uploadInput.addEventListener('change', handleImageUpload);

cropButton.addEventListener('click', () => {
    if (cropperInstance === null) {
        console.log('Nзображение не загружено');
        alert('Сначала загрузите изображение');
        return
    };

    const canvas = cropperInstance.getCroppedCanvas();

    if(!canvas) {
        console.error('Не удалось получить обрезанное изображение');
        alert('Ошибка при обрезке изображения');
        return
    };

    const croppedImageUrl = canvas.toDataURL('image/png');
    croppedImage.src = croppedImageUrl;
    croppedImageContainer.classList.remove('hidden');
    croppedImage.style.display = 'block';

    downloadButton.disabled = false;

    console.log('Изображение обрезано успешно')
});

downloadButton.addEventListener('click', () => {
    if(!croppedImage.src || croppedImage.src === '') {
        alert('Нет обрезанного изображения для сохранения');
        return;
    };

    const link = document.createElement('a');
    link.download = 'cropped-image.png';
    link.href = croppedImage.src;

    link.click();

    console.log('Изображение сохранено на компьютер')
});






